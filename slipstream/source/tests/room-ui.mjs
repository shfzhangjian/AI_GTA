// Start the game server first. Optionally set URL to the server address.
// Uses installed Chrome or the Chromium binary installed by Playwright.
import { strict as assert } from 'node:assert'
import { existsSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { chromium } from 'playwright'

const url = process.env.URL || 'http://127.0.0.1:5188/'
const browser = await chromium.launch({
  channel: existsSync(chromium.executablePath()) ? 'chromium' : 'chrome',
  args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding']
})
const errors = []
const clients = []

async function pilot(name, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 844, height: 390 } : { width: 1120, height: 680 },
    isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1
  })
  page.setDefaultTimeout(20000)
  const client = { name, page, mobile }
  clients.push(client)
  page.on('pageerror', error => errors.push(name + ': ' + error.stack))
  page.on('websocket', ws => {
    if (new URL(ws.url()).pathname !== '/ws') return
    ws.on('framereceived', ({payload}) => {
      const data = JSON.parse(payload)
      if (data.type === 'room') {
        if (data.room.startAt !== client.room?.startAt) client.players = null
        client.room = data.room
      }
      if (data.type === 'frame') client.players = data.players
      if (data.type === 'error') errors.push(name + ': ' + data.message)
    })
  })
  client.press = async action => {
    const button = page.locator('[data-act="' + action + '"]:visible')
    if (mobile) await button.tap()
    else await button.click()
  }
  await page.goto(url)
  if (!mobile) {
    await page.locator('[data-act="map"][data-id="ridge"]').click()
    await page.locator('[data-act="mode"][data-id="race"]').click()
  }
  await client.press('online')
  await page.locator('#nickname').fill(name)
  return client
}

async function checkRoom(client, code) {
  const { page } = client
  await page.locator('.roster li').nth(1).waitFor()
  assert.equal(await page.locator('.roomcode b').innerText(), code)
  const summary = await page.locator('#dialog').innerText()
  for (const text of ['云脊峡谷', '计时竞速', '桌面飞手', '手机飞手']) assert.ok(summary.includes(text), summary)
  assert.equal(await page.locator('[data-act="launch"]').count(), client.mobile ? 0 : 1)
}

async function pushStick(page) {
  const stick = page.locator('#rightStick')
  await stick.waitFor()
  const { x, y, width, height } = await stick.boundingBox()
  const cdp = await page.context().newCDPSession(page)
  const touch = (type, offset) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + width / 2, y: y + height * (0.5 - offset), id: 1 }]
  })
  await touch('touchStart', 0)
  await touch('touchMove', 0.45)
  return async () => {
    await touch('touchEnd')
    await cdp.detach()
  }
}

async function fly(client) {
  const { page, mobile } = client
  await page.locator('#hud').waitFor()
  await page.waitForFunction(() => document.querySelector('#timer')?.textContent > '00:00.00')
  const first = await page.locator('#gatecount').innerText()
  assert.match(first, /^00\s*\/\s*12$/)
  assert.match(await page.locator('#ranking').textContent(), /[12]\s*\/\s*2/)
  if (!mobile) await page.keyboard.down('w')
  const release = mobile ? await pushStick(page) : () => page.keyboard.up('w')
  try {
    await page.waitForFunction(first => {
      const label = document.querySelector('#gatecount')?.innerText
      return label && label !== first
    }, first)
  } finally { await release() }
  const passed = await page.locator('#gatecount').innerText()
  assert.match(passed, /^01\s*\/\s*12$/)
  console.log('PASS', client.name, first, '→', passed)
}

async function quit(client) {
  await client.press('pause')
  await client.press('quit')
  await client.page.locator('#hud').waitFor({ state: 'hidden' })
}

async function verifyInvite(host, code) {
  const { page } = host
  await host.press('invite')
  await page.waitForFunction(() => {
    const qr = document.querySelector('#qr')
    return qr?.querySelector('.addr') || qr?.textContent.includes('暂无局域网地址')
  })
  const address = page.locator('#qr .addr')
  if (await address.count()) {
    assert.equal(new URL(await address.innerText()).searchParams.get('room'), code)
    await page.locator('.qrimg').waitFor()
  }
  await host.press('close')
  await page.locator('.roomcode b').waitFor({timeout: 3000})
  assert.equal(await page.locator('.roomcode b').innerText(), code)
}

try {
  const [host, guest] = await Promise.all([pilot('桌面飞手', false), pilot('手机飞手', true)])
  await host.press('create')
  const code = await host.page.locator('.roomcode b').innerText()
  assert.match(code, /^[A-Z2-9]{6}$/)
  await verifyInvite(host, code)
  console.log('PASS invite and return to original room')
  await guest.page.locator('#code').fill(code)
  await guest.press('join')
  await Promise.all(clients.map(c => checkRoom(c, code)))
  console.log('PASS both rosters and host-only launch')
  let previousStart = 0
  for (let round = 1; round <= 2; round++) {
    if (round > 1) {
      await host.press('pause')
      await host.press('lobby')
      await Promise.all(clients.map(c => checkRoom(c, code)))
    }
    await host.press('launch')
    await Promise.all(clients.map(fly))
    assert.equal(host.room.phase, 'playing')
    assert.ok(host.room.startAt > previousStart)
    assert.equal(host.room.startAt, guest.room.startAt)
    previousStart = host.room.startAt
    const synced = c => c.players?.length === 2 && c.players.every(p => p.progress >= 1 && p.updatedAt > 0)
    for (let i = 0; i < 100 && !clients.every(synced); i++) await wait(50)
    assert.ok(clients.every(synced), 'Both pages must receive both pilots passing gate one')
    console.log('PASS round', round, 'synchronized start and both gate updates on both clients')
  }
  await quit(guest)
  for (let i = 0; i < 100 && host.room.players.length > 1; i++) await wait(50)
  assert.equal(host.room.players.length, 1)
  await quit(host)
  assert.deepEqual(errors, [])
  console.log('PASS mobile and desktop exited cleanly')
} catch (error) {
  for (const { name, page, room, players } of clients) {
    console.error(name, room?.phase, players, await page.locator('body').innerText({timeout: 2000}).catch(() => ''))
  }
  if (errors.length) console.error(errors)
  throw error
} finally {
  await browser.close()
}
