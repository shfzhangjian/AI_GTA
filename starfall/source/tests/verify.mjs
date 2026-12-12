import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const offline = pathToFileURL(resolve('dist/Starfall.html')).href
const url = (process.argv[2] || offline) + '?verify'
const folder = 'captures/verification'
await mkdir(folder, { recursive: true })
const result = { renderer: '', errors: [], warnings: [], tests: [], performance: [] }
const regular = ['--enable-gpu']
if (process.platform === 'win32') regular.push('--use-angle=d3d11')
const noVsync = [...regular, '--disable-gpu-vsync', '--disable-frame-rate-limit']
const channel = process.env.BROWSER || 'chrome'

async function inChrome(args, test) {
  const browser = await chromium.launch({ channel, headless: true, args })
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, acceptDownloads: true })
    page.setDefaultTimeout(12000)
    page.on('console', (m) => {
      if (m.type() === 'error') result.errors.push(m.text())
      if (m.type() === 'warning') result.warnings.push(m.text())
    })
    page.on('pageerror', (e) => result.errors.push(e.message))
    if (url.startsWith('file:'))
      page.on('request', (r) => {
        if (/^https?:/.test(r.url())) result.errors.push('Unexpected network request to ' + r.url())
      })
    await page.goto(url)
    await page.waitForFunction(() => window.metrics?.().frames > 1)
    const info = await page.evaluate(() => {
      const gl = renderer.getContext()
      return {
        version: gl.getParameter(gl.VERSION),
        gpu: gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
        width: gl.drawingBufferWidth,
        height: gl.drawingBufferHeight,
        bloom: [bloom.radius, bloom.threshold, bloom.strength],
      }
    })
    assert.match(info.version, /WebGL 2/)
    assert.doesNotMatch(info.gpu, /swiftshader|llvmpipe|software|basic render driver/i)
    assert.deepEqual(info.bloom, [0.86, 0.46, 0.46])
    result.renderer = info
    console.log(info)
    await test(page)
    assert.equal(await page.evaluate(() => renderer.getContext().getError()), 0)
    assert.deepEqual(result.errors, [])
  } finally {
    await browser.close()
  }
}

async function slider(page, id, v) {
  await page.locator('#' + id).evaluate((el, v) => {
    el.value = v
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }, String(v))
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
}

async function rate(page, mode, ms) {
  // Count actual scene renders, not RAF callbacks. gl.finish drains the queue
  // before starting and after the measurement, including the last bloom pass.
  const sample = await page.evaluate(async (ms) => {
    const gl = renderer.getContext()
    gl.finish()
    const start = performance.now(),
      first = metrics().frames
    await new Promise((r) => setTimeout(r, ms))
    gl.finish()
    const last = metrics().frames,
      duration = performance.now() - start
    return {
      frames: last - first,
      elapsedMs: Math.round(duration),
      fps: +(((last - first) * 1000) / duration).toFixed(2),
      drawingBuffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
    }
  }, ms)
  result.performance.push({ mode, ...sample })
  console.log(mode, sample)
}

await inChrome(regular, async (page) => {
  await page.waitForTimeout(440)
  await rate(page, 'Display synchronized', 1500)
  const click = (sel) => page.locator(sel).click()
  const shot = async (name) => {
    await page.mouse.move(10, 10)
    await page.waitForTimeout(250)
    await page.screenshot({ path: folder + '/' + name + '.png' })
  }
  await click('#run')
  assert.equal(await page.evaluate(() => state.playing), false)
  for (const [time, label, name, expected] of [
    [0, '19:15', 'dusk', [1, 1, 1]],
    [120, '21:15', 'evening', [1, 1, 1]],
    [186, '22:21', 'kitchen-off', [0, 1, 1]],
    [198.7, '22:33', 'meteor-one', [0, 1, 1]],
    [225, '23:00', 'porch-only', [0, 0, 1]],
    [285, '00:00', 'midnight', [0, 0, 0]],
    [412.5, '02:07', 'meteor-two', [0, 0, 0]],
    [540, '04:15', 'early', [0, 0, 0]],
    [590, '05:05', 'dawn', [1, 0, 0]],
  ]) {
    await slider(page, 'scrub', time)
    assert.equal(await page.locator('#clock').textContent(), label)
    const actual = await page.evaluate(() =>
      scene.getObjectByName('Stone cottage').children[0].material.uniforms.rooms.value.toArray(),
    )
    assert.deepEqual(actual, expected)
    await shot(name)
    assert.equal(await page.evaluate(() => renderer.getContext().getError()), 0)
    result.tests.push(name)
  }
  await slider(page, 'scrub', 285)
  const bg = await page.evaluate(() => {
    const star = scene.getObjectByName('Stellar PSFs')
    const dome = scene.getObjectByName('Galactic radiance and atmosphere')
    const mask = camera.layers.mask
    const u = dome.material.uniforms.uStrength
    const power = u.value
    u.value = 0
    star.visible = false
    camera.layers.set(1)
    const rt = target.clone()
    rt.samples = 0
    rt.setSize(256, 144)
    renderer.setRenderTarget(rt)
    renderer.render(scene, camera)
    const pixels = new Uint16Array(256 * 144 * 4)
    renderer.readRenderTargetPixels(rt, 0, 0, 256, 144, pixels)
    renderer.setRenderTarget(null)
    rt.dispose()
    u.value = power
    camera.layers.mask = mask
    star.visible = true
    let peak = 0
    for (let i = 0; i < pixels.length; i++) if (i % 4 !== 3) peak = Math.max(peak, pixels[i])
    return (1 + (peak % 1024) / 1024) * 2 ** ((peak >> 10) - 15)
  })
  assert.ok(bg > 0.001 && bg < 0.03, 'Background outside range ' + bg)
  result.nightPeakLinearRGB = bg
  console.log('Deep-night background peak channel', bg)
  await click('#tuning')
  await shot('settings')
  for (const [id, x] of Object.entries({
    intensity: 1.54,
    width: 1.27,
    tilt: -17,
    dust: 1.26,
    bloom: 0.65,
  })) {
    await slider(page, id, x)
    assert.equal(await page.evaluate((k) => state[k], id), x)
  }
  assert.equal(await page.evaluate(() => bloom.strength), 0.65)
  await click('#galaxy')
  await click('#parallax')
  await slider(page, 'scrub', 130)
  assert.equal(await page.evaluate(() => camera.position.x), 0)
  assert.equal(
    await page.evaluate(
      () => scene.getObjectByName('Galactic radiance and atmosphere').material.uniforms.uStrength.value,
    ),
    0,
  )
  await shot('without-galaxy')
  await click('#reset')
  await click('#close')
  await click('#speed')
  await click('#speeds button:last-child')
  assert.equal(await page.evaluate(() => state.speed), 960)
  await click('#preset')
  await shot('presets')
  for (const i of [1, 2, 3, 0]) {
    if (i !== 1) await click('#preset')
    await page.locator('.preview').nth(i).click()
    assert.equal(await page.evaluate(() => state.preset), i - 1)
    await shot('preset-' + i)
  }
  const downloaded = page.waitForEvent('download')
  await click('#snap')
  await (await downloaded).saveAs(folder + '/snapshot.png')
  await click('#fullscreen')
  await page.waitForFunction(() => !!document.fullscreenElement)
  await click('#fullscreen')
  await page.waitForFunction(() => !document.fullscreenElement)
  await page.keyboard.press('h')
  assert.ok(await page.locator('#controls').evaluate((el) => el.inert))
  await page.keyboard.press('h')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForFunction(() => document.getElementById('status').hidden)
  await page.mouse.click(82, 55)
  await page.keyboard.press('h')
  await shot('mobile')
  await click('#tuning')
  await shot('mobile-controls')
  await click('#close')
  const sliderRect = await page.locator('#scrub').boundingBox()
  await page.mouse.move(sliderRect.x + sliderRect.width * 0.25, sliderRect.y + 24)
  await page.mouse.down()
  await page.mouse.move(sliderRect.x + sliderRect.width * 0.78, sliderRect.y + 24, { steps: 4 })
  await page.mouse.up()
  assert.ok(Math.abs((await page.evaluate(() => state.minutes)) - 460) < 4)
  await page.evaluate(async () => {
    const gl = renderer.getContext()
    if (!gl.getExtension('WEBGL_lose_context')) throw new Error('No context loss extension')
    const restored = new Promise((r) =>
      renderer.domElement.addEventListener('webglcontextrestored', r, { once: true }),
    )
    renderer.forceContextLoss()
    setTimeout(() => renderer.forceContextRestore(), 260)
    await restored
    document.getElementById('run').click()
  })
  const before = await page.evaluate(() => metrics().frames)
  await page.waitForFunction((n) => metrics().frames > n + 25, before)
  await shot('restored')
  result.tests.push(
    'WebGL context restore',
    '5 sliders',
    '2 switches',
    '4 views',
    'time drag',
    'speed',
    'clean PNG',
    'fullscreen',
    'hide UI',
    'mobile',
  )
})
await inChrome(noVsync, async (page) => {
  for (const [at, label] of [
    [0, 'Dusk'],
    [285, 'Midnight'],
    [580, 'Dawn'],
  ]) {
    await page.evaluate((at) => {
      const el = document.getElementById('scrub')
      el.value = at
      el.dispatchEvent(new Event('input', { bubbles: true }))
      document.getElementById('run').click()
    }, at)
    await page.waitForTimeout(600)
    await rate(page, '60 fps app clock, browser vsync disabled / ' + label, 3500)
  }
})
await writeFile(folder + '/report.json', JSON.stringify(result, null, 2))
console.log('Errors:', result.errors, 'Warnings:', result.warnings)
console.log('Saved to', folder)
