import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'

const apple = process.argv.includes('--webkit')
const browser = apple
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chrome', args: ['--enable-webgl', '--ignore-gpu-blocklist'] })
const url = process.env.IRON_URL || 'http://127.0.0.1:5198/'
const errors = []
const ready = async (page) => page.waitForSelector('#boot[hidden]', { state: 'attached', timeout: 20000 })

async function checkButtons(page, selectors) {
  const blocked = await page.evaluate(
    (selectors) =>
      selectors.filter((sel) => {
        const el = document.querySelector(sel)
        if (!el) return true
        const { left, top, width, height, right, bottom } = el.getBoundingClientRect()
        return (
          width < 12 ||
          height < 12 ||
          left < -1 ||
          top < -1 ||
          right > innerWidth + 1 ||
          bottom > innerHeight + 1 ||
          !el.contains(document.elementFromPoint(left + width / 2, top + height / 2))
        )
      }),
    selectors,
  )
  assert.deepEqual(blocked, [], JSON.stringify(page.viewportSize()))
}
const commands = [
  '#hudToggle',
  '#pause',
  '#lan',
  '[data-mode="2"]',
  '#mini',
  '#mapName',
  '[data-act=move]',
  '[data-act=drive]',
  '[data-drawer=objective]',
  '[data-drawer=battleTools]',
  '[data-drawer=shop]',
]

async function gameplay(touch) {
  const page = await browser.newPage({
    viewport: touch ? { width: 1024, height: 768 } : { width: 1440, height: 900 },
    hasTouch: touch,
    isMobile: touch,
  })
  page.setDefaultTimeout(6500)
  // The LAN build transfers the game and embedded art with the document.
  page.setDefaultNavigationTimeout(30000)
  page.on('pageerror', (e) => errors.push(e.message))
  const press = (key) => page.keyboard.press(key)
  const click = (sel) => (touch ? page.tap(sel) : page.click(sel))
  const visible = async (...sels) => {
    for (const s of sels) await page.waitForSelector(s)
  }
  const hidden = async (...sels) => {
    for (const s of sels) await page.waitForSelector(s, { state: 'hidden' })
  }
  await page.goto(url)
  await ready(page)
  await visible('#hudDock', '#selected', '#cash', '#mini')
  await hidden('#brand', '#shop', '#objective', '#battleTools', '#guide', '#sound')
  await checkButtons(page, commands)
  await click('[data-drawer=objective]')
  await visible('#objective', '#points')
  await click('[data-drawer=battleTools]')
  await hidden('#objective')
  await checkButtons(page, ['#orderDrop', '#orderRaid', '#orderStrike', '#toFront'])
  if (touch) await page.touchscreen.tap(490, 300)
  else await press('Escape')
  await hidden('#battleTools', '#modal')
  assert.equal(await page.textContent('#unit b'), '突击兵')
  assert.equal(await page.evaluate(() => window.matchApp?.game.running ?? false), false)

  await click('[data-drawer=battleTools]')
  await click('#orderRaid')
  await hidden('#battleTools', '#dockButtons')
  await visible('#orderStrip', '#targetTools #points', '#targetTools #raidAxis')
  await checkButtons(page, ['#raidAxis', '#cancelOrder', '[data-point=C]'])
  const direction = await page.textContent('#raidAxis')
  await click('#raidAxis')
  assert.notEqual(await page.textContent('#raidAxis'), direction)
  await click('#hudToggle')
  await visible('#objective #points', '#battleTools #raidAxis', '#shop', '#guide')
  await hidden('#hudDock')
  await click('#hudToggle')
  await visible('#targetTools #raidAxis')
  await click('#cancelOrder')
  await hidden('#orderStrip', '#raidAxis')
  await click('[data-act=capture]')
  await visible('#targetTools #points')
  await click('#cancelOrder')
  await click('[data-drawer=shop]')
  await click('[data-tab="3"]')
  await click('[data-buy=rifle]')
  await visible('#productionBadge')
  await click('[data-drawer=shop]')
  await hidden('#shop')
  assert.equal(await page.textContent('#productionBadge'), '1')
  await click('[data-drawer=shop]')
  await click('[data-cancel="0"]')
  await hidden('#productionBadge')
  await click('[data-tab="5"]')
  await visible('#mineSummary')
  await click('[data-tab="2"]')
  await hidden('#mineSummary')
  await click('[data-buy=power]')
  await hidden('#shop')
  await visible('#orderStrip')
  await click('#cancelOrder')
  await click('#pause')
  await visible('[data-layout=compact][aria-pressed=true]')
  await click('[data-layout=full]')
  await visible('[data-layout=full][aria-pressed=true]')
  const before = await page.textContent('[data-audio]')
  await click('[data-audio]')
  assert.notEqual(await page.textContent('[data-audio]'), before)
  await click('footer [data-close]')
  await visible('#brand', '#shop', '#battleTools')
  await page.reload()
  await ready(page)
  await visible('#shop', '#objective')
  await hidden('#hudDock')
  if (!touch) {
    await press('Shift+u')
    await visible('#hudDock')
    await press('u')
    await hidden('#hudDock', '#selected', '#overlay', '#mini')
    await press('Escape')
    await visible('#hudDock', '#selected', '#overlay')
    await press('b')
    await visible('#shop', '[data-buy=power]')
    await press('Escape')
    await hidden('#shop', '#modal')
    await press('n')
    await visible('[data-buy=bunker]')
    await press('t')
    await visible('#targetTools #points')
    await hidden('#shop')
    await press('Escape')
  } else {
    await click('#hudToggle')
    for (const [width, height] of [
      [1194, 834],
      [768, 1024],
      [852, 393],
      [390, 812],
    ]) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(120)
      await checkButtons(page, [...commands, '[data-zoom=in]'])
      await click('[data-drawer=battleTools]')
      await checkButtons(page, ['#orderDrop', '#orderRaid', '#orderStrike', '#toFront'])
      await click('[data-drawer=shop]')
      await checkButtons(page, ['[data-tab="0"]', '[data-tab="5"]', '[data-buy=rifle]'])
      await click('[data-drawer=shop]')
    }
    await page.setViewportSize({ width: 768, height: 1024 })
  }
  await click('[data-mode="2"]')
  await visible('#driverPanel', '#quickSkill', '#mini', '#overlay')
  await hidden('#hudDock', '#selected', '#economy', '#guide')
  if (touch) await checkButtons(page, ['[data-hold=KeyW]', '[data-hold=Space]', '#quickSkill'])
  await click('[data-mode="3"]')
  await visible('#driverPanel')
  await click('[data-mode="1"]')
  await checkButtons(page, commands)
  await page.close()
  console.log(apple ? 'WebKit' : 'Chrome', touch ? 'touch' : 'desktop', 'HUD OK')
}

try {
  if (!apple) await gameplay(false)
  await gameplay(true)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
