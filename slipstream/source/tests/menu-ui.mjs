// Run npm run build first. Uses a separate production server and fresh profiles.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'

const server = spawn(process.execPath, ['server.mjs', '--production'], {
  cwd: new URL('../', import.meta.url), env: { ...process.env, PORT: '5191' },
  stdio: ['ignore', 'pipe', 'inherit']
})
const issues = new Set()
let browser

async function checkLayout(page, sizes) {
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    const problems = await page.evaluate(async () => {
      await document.fonts.ready
      const out = []
      const buttons = [...document.querySelectorAll('#menu button')].filter(el => el.offsetWidth)
      for (const b of buttons) {
        const rect = b.getBoundingClientRect(), x = rect.x + rect.width / 2, y = rect.y + rect.height / 2
        const scrollBox = b.closest('.workshop')?.getBoundingClientRect()
        if (scrollBox && (y < scrollBox.top || y > scrollBox.bottom)) continue
        if (!b.contains(document.elementFromPoint(x, y))) out.push('covered button ' + (b.textContent || b.title || b.ariaLabel))
      }
      for (const [a,b] of [['.brand','nav'],['nav','.actions'],['.brand','.actions'],['.hero','.scenes'],['.launch','.scenes'],['.deck','footer']]) {
        const r = document.querySelector(a)?.getBoundingClientRect()
        const s = document.querySelector(b)?.getBoundingClientRect()
        if (r && s && Math.min(r.right,s.right) > Math.max(r.left,s.left)+2 && Math.min(r.bottom,s.bottom) > Math.max(r.top,s.top)+2) out.push(a+' overlaps '+b)
      }
      return out
    })
    for (const problem of problems) issues.add(width+'×'+height+' '+problem)
  }
}

async function run(mobile, sizes) {
  const page = await browser.newPage({ isMobile: mobile, hasTouch: mobile })
  page.on('pageerror', error => issues.add(error.stack))
  page.setDefaultTimeout(12000)
  const hit = selector => page.locator(selector)[mobile ? 'tap' : 'click']()
  const press = action => hit('[data-act="' + action + '"]')
  await page.goto('http://127.0.0.1:5191/')
  await page.locator('nav').waitFor()
  await checkLayout(page, sizes)
  await press('sound')
  await hit('nav [data-act=shop]')
  await checkLayout(page, sizes)
  const stats = await page.locator('.stats').innerText()
  const mods = ['[data-key=motor][data-id="1"]', '[data-key=prop][data-id="1"]', '[data-key=cell][data-id="2"]', '[aria-label="冰蓝"]']
  for (const selector of mods) await hit(selector)
  assert.notEqual(await page.locator('.stats').innerText(), stats)
  await hit('.workshop [data-act=home]')
  await page.reload()
  assert.equal(await page.locator('[data-act=sound]').getAttribute('title'), '开启声音')
  await press('settings')
  assert.equal(await page.locator('[data-set=volume]').isChecked(), false)
  await hit('[data-set=volume]')
  await press('close')
  assert.equal(await page.locator('[data-act=sound]').getAttribute('title'), '关闭声音')
  await hit('nav [data-act=shop]')
  for (const selector of mods) await page.locator(selector + '.sel').waitFor()
  await press('stock')
  assert.equal(await page.locator('.stats').innerText(), stats)
  await hit('.workshop [data-act=home]')
  await hit('[data-act=map][data-id=zone]')
  await page.locator('[data-id=rescue].active').waitFor()
  await press('start')
  await page.locator('#hud').waitFor()
  assert.match(await page.locator('.flight-info').innerText(), /灰烬战区.*战区救援/)
  await page.waitForFunction(() => document.querySelector('#timer').textContent > '00:00.00')
  await press('pause')
  const time = await page.locator('#timer').innerText()
  await page.waitForTimeout(180)
  assert.equal(await page.locator('#timer').innerText(), time)
  await hit('.primary[data-act=resume]')
  await press('reset')
  assert.equal(await page.locator('#feedback').textContent(), '已复位')
  await press('pause')
  await press('quit')
  await page.locator('#menu .start').waitFor()
  await page.close()
  console.log('PASS', mobile ? 'touch' : 'desktop', sizes, 'menu, upgrades, settings, rescue, pause, reset, quit')
}

try {
  await once(server.stdout, 'data', {signal: AbortSignal.timeout(5000)})
  browser = await chromium.launch({ channel: existsSync(chromium.executablePath()) ? 'chromium' : 'chrome' })
  await run(false, [[1440,900],[1024,768],[1280,720]])
  await run(true, [[320,568],[360,640],[390,844],[430,932],[568,320],[667,375],[844,390]])
  assert.deepEqual([...issues], [])
} finally {
  await browser?.close()
  server.kill()
}
