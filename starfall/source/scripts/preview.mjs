import { chromium } from 'playwright'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const folder = resolve('../previews')
const demo = pathToFileURL(resolve('dist/Starfall.html')).href + '?verify'
const fps = 60
const count = 20 * fps
const browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome', args: ['--enable-gpu'] })
let encoder
try {
  await mkdir(folder, { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(demo)
  await page.waitForFunction(() => window.metrics?.().frames > 1)
  await page.locator('#run').click()
  for (const [name, t] of [
    ['valley', 120],
    ['dusk', 0],
    ['midnight', 285],
    ['dawn', 590],
  ]) {
    await page.evaluate((t) => {
      const slider = document.querySelector('#scrub')
      slider.value = t
      slider.dispatchEvent(new Event('input', { bubbles: true }))
    }, t)
    await page.mouse.move(12, 12)
    await page.waitForTimeout(180)
    await page.screenshot({ path: resolve(folder, name + '.jpg'), quality: 92 })
  }
  // The app uses 1.2x supersampling at DPR 1. Capture its native 1280x720 buffer.
  await page.setViewportSize({ width: 1067, height: 600 })
  await page.waitForTimeout(180)
  await page.evaluate(() => {
    renderer.setAnimationLoop(null)
    if (renderer.domElement.width !== 1280 || renderer.domElement.height !== 720) {
      throw new Error('Unexpected drawing buffer dimensions')
    }
  })
  encoder = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      '-an',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-preset',
      'fast',
      '-crf',
      '18',
      '-maxrate',
      '5400k',
      '-bufsize',
      '8M',
      '-movflags',
      '+faststart',
      resolve(folder, 'night.mp4'),
    ],
    { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true },
  )
  const done = once(encoder, 'close')
  for (let i = 0; i < count; ++i) {
    const data = await page.evaluate(
      ([frame, n, fps]) => {
        draw({ ...state, minutes: (590 * frame) / (n - 1) }, frame / fps)
        return renderer.domElement.toDataURL('image/jpeg', 0.95).split(',')[1]
      },
      [i, count, fps],
    )
    if (!encoder.stdin.write(Buffer.from(data, 'base64'))) await once(encoder.stdin, 'drain')
    if (i % 300 === 0) console.log('Rendered', i, 'of', count)
  }
  encoder.stdin.end()
  const [code] = await done
  if (code !== 0 || errors.length) throw new Error('Preview failed ' + code + ' ' + errors.join(' / '))
  console.log('Preview complete', count, 'frames')
} finally {
  if (encoder && encoder.exitCode === null) encoder.kill()
  await browser.close()
}
