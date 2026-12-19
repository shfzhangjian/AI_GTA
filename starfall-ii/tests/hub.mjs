// Use a fresh browser profile. Supply the hub URL (including the project path).
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
const base = process.argv[2] || 'https://shfzhangjian.github.io/AI_GTA/'
const url = name => new URL(name, base).href
const game = url('starfall-ii/')
const archive = game + 'Starfall-II.zip'
const browser = await chromium.launch({
  headless: true, channel: 'chrome', args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: {width: 1536, height: 864} })
  page.setDefaultTimeout(30000)
  const errors = []
  page.on('pageerror', err => errors.push(err.message))
  page.on('response', r => {
    if (r.status() >= 400 && r.url().includes('starfall-ii')) errors.push([r.status(), r.url()])
  })
  await page.addInitScript(() => {
    window.chimes = 0
    const oscillator = AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator = function (...args) {
      window.chimes++
      return oscillator.apply(this, args)
    }
    document.addEventListener('click', e => {
      if (e.target.closest('#rail [data-id="starfall-ii"]')) window.selectedAt = performance.now()
    }, true)
    document.addEventListener('loadstart', e => {
      if (e.target instanceof HTMLVideoElement && e.target.src.endsWith('/starfall-ii.mp4'))
        window.startedAfter = performance.now() - window.selectedAt
    }, true)
  })
  const href = s => page.locator(s).evaluate(e => e.href)
  const shot = n => page.screenshot({path: 'shots/hub-' + n + '.png'})
  await page.goto(base, {waitUntil:'domcontentloaded'})
  const tile = '#rail [data-id="starfall-ii"]'
  await page.waitForSelector(tile)
  const ids = await page.locator('#catalog article').evaluateAll(list => list.map(n => n.dataset.id))
  assert.equal(ids.length, new Set(ids).size)
  assert(ids.includes('starfall') && ids.includes('wind-sprint'))
  await page.click(tile)
  assert.equal(await href('#start'), game)
  assert.equal(await href('#video'), game + 'gameplay.mp4')
  assert(await page.locator('#headline.switch').count())
  await page.waitForFunction(() => window.chimes > 0)
  await page.waitForSelector('#art img.live[src$="starfall-ii.webp"]')
  await page.waitForFunction(() => document.querySelector('#rail [aria-current] img').naturalWidth > 0)
  await page.waitForTimeout(725)
  await shot('home')
  await page.waitForFunction(() => document.querySelector('#footage video.visible')?.currentTime > .35)
  const clip = await page.locator('#footage video.visible').evaluate(v => ({
    src:v.currentSrc, delay:window.startedAfter, chimes:window.chimes,
    seconds:v.duration, width:v.videoWidth, loop:v.loop, muted:v.muted, playing:!v.paused,
  }))
  console.log('Home',ids.length,clip)
  assert.equal(clip.src, url('hub/previews/starfall-ii.mp4'))
  assert(clip.delay >= 2950 && clip.delay < 5000)
  assert(clip.playing && clip.loop && clip.muted && clip.seconds === 12 && clip.width === 1280)
  await page.waitForTimeout(1150)
  await shot('loop')
  await page.waitForFunction(() => document.querySelector('#footage video.visible')?.currentTime > 11)
  await page.waitForFunction(() => document.querySelector('#footage video.visible')?.currentTime < 2)
  console.log('Observed playback across the loop boundary')
  await page.click('#save')
  await page.click('[data-page=saved]')
  const result = '#tiles [data-id="starfall-ii"]'
  await page.waitForSelector(result)
  await page.click('#search')
  await page.fill('#query','星阙战纪2')
  assert.equal(await page.locator('#tiles .result').count(), 1)
  await page.click('#filters button:text-is("支持联机")')
  await page.click(result)
  await page.click('#more')
  assert.equal(await href('#info a[download]'),archive)
  assert.equal(await href('#info a[href*="github.com"]'),'https://github.com/shfzhangjian/AI_GTA/tree/main/starfall-ii')
  await shot('detail')
  const downloading = page.waitForEvent('download', {timeout:90000})
  await page.click('#info a[download]')
  const download = await downloading
  const checksum = p => createHash('sha256').update(readFileSync(p)).digest('hex')
  assert.equal(checksum(await download.path()),checksum('Starfall-II.zip'))
  console.log('Favorites, search, source and download verified', download.suggestedFilename())
  await page.keyboard.press('Escape')
  await page.click('#rail [data-id="wind-sprint"]')
  assert.equal(await href('#start'), url('wind-sprint/'))
  await page.click(tile)
  await page.click('#start', {timeout:90000})
  await page.waitForSelector('#menu:not([hidden])', {timeout:90000})
  assert.equal(await page.locator('#roster button').count(),6)
  await page.click('#multiplayer')
  await page.waitForSelector('#party a[download]')
  assert.equal(await href('#party a[download]'),archive)
  await page.click('#party .close')
  await page.click('#roster [data-id=frost]')
  await shot('menu')
  await page.click('#battleMode')
  await page.click('[data-map="1"]')
  await page.click('#start')
  await page.waitForSelector('#battle:not([hidden])')
  await page.keyboard.down('w')
  await page.keyboard.down('d')
  await page.waitForTimeout(2300)
  await page.keyboard.press('q')
  await page.waitForTimeout(280)
  await shot('battle')
  console.log('In battle',page.url(),(await page.innerText('#score')).replaceAll('\n',' '))
  assert.match(await page.innerText('#score'), /00:0[1-9]/)
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
