// End-to-end check of the distributable file. Build it first with npm run build.
// Uses fresh offline profiles, real input events and public UI state only.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright'

const html = new URL('../index.html',import.meta.url)
assert.ok(existsSync(html),'Run npm run build before the browser test.')
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser = await chromium.launch({
  executablePath: existsSync(chrome) ? chrome : undefined,
  args:['--enable-unsafe-swiftshader']
})
const errors = []
async function openGame(touch=false) {
  const context = await browser.newContext({
    viewport:touch ? {width:844,height:390} : {width:1000,height:600},
    offline:true, hasTouch:touch, isMobile:touch
  })
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>errors.push(e.stack || e.message))
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
  const action = key => page.locator('button[data-action="'+key+'"]')
  const click = key => touch ? action(key).first().tap() : action(key).first().click()
  const mode = name => page.locator('body[data-mode="'+name+'"]').waitFor()
  const ready = async () => {
    await page.locator('#boot').waitFor({state:'detached'})
    await mode('home')
    assert.ok(await page.locator('#world').isVisible())
  }
  await page.goto(html.href)
  await ready()
  return {page,action,click,mode,reload:async()=>{await page.reload();await ready()}}
}

// A transformation takes simulation time. Retry direct keys on slow software
// renderers where a second of wall time can be fewer than 12 frames.
async function form(page,n,send) {
  for (let i=0;i<40;i++) {
    if (await page.locator('body').getAttribute('data-form')===String(n)) return
    await send()
    await page.waitForTimeout(125)
  }
  assert.fail('Failed to enter form '+n)
}

async function desktop() {
  const {page,action,click,mode,reload} = await openGame()
  const key = page.keyboard
  await click('map')
  assert.equal(await page.locator('.mission').count(),12)
  assert.ok(await action('mission-1').isDisabled())
  await click('back')
  await click('settings')
  await click('set-quality-0')
  await click('set-shake-0')
  await page.getByRole('slider').press('ArrowRight')
  await click('back')
  await reload()
  await click('settings')
  for (const id of ['set-quality-0','set-shake-0']) assert.equal(await action(id).getAttribute('aria-pressed'),'true')
  assert.equal(await page.getByRole('slider').inputValue(),'1.1')
  await click('back')
  await click('start')
  await mode('brief')
  assert.match(await page.locator('h2').innerText(),/晨曦货港/)
  await click('launch')
  await mode('play')
  assert.ok(await page.locator('#hud').isVisible())
  await form(page,1,()=>key.press('f'))
  await form(page,2,()=>key.press('3'))
  await key.press('p')
  await mode('pause')
  await key.press('1')
  assert.equal(await page.locator('body').getAttribute('data-form'),'2')
  await click('help')
  await mode('help')
  await click('back')
  await mode('pause')
  await click('resume')
  await mode('play')
  await key.press('p')
  await mode('pause')
  await click('restart')
  await mode('play')
  assert.equal(await page.locator('body').getAttribute('data-form'),'0')
  console.log('Desktop settings, reload, transformations, pause, resume and restart passed.')

  // Focus with Q. Mouse fire alone must clear the port. The second level
  // requires actually moving through the gates in car form.
  for (const race of [false,true]) {
    if (race) {
      await click('next')
      await mode('brief')
      assert.match(await page.locator('h2').innerText(),/风车廊桥/)
      await click('launch')
      await mode('play')
      await key.press('2')
      await key.down('w')
    } else {
      await page.mouse.move(500,300)
      await page.mouse.click(500,300,{button:'right'})
      await page.mouse.down()
    }
    let intercept=false
    const end = Date.now()+45000
    while (Date.now()<end && await page.locator('body[data-mode=play]').count()) {
      if (race && !intercept && await page.locator('body[data-phase=intercept]').count()) {
        intercept=true
        await key.up('w')
        await key.press('1')
        await key.down('j')
      }
      await key.press('q')
      await page.waitForTimeout(195)
    }
    if (race) {assert.ok(intercept); await key.up('j'); await key.up('w')}
    else await page.mouse.up()
    await mode('result')
    assert.equal(await page.locator('h2').innerText(),'任务完成')
    console.log(await page.locator('.results header label').innerText(),await page.locator('.stats strong').allTextContents())
  }
  await click('home')
  await reload()
  assert.match(await action('start').innerText(),/继续战役/)
  await click('map')
  assert.ok(await action('mission-2').isEnabled())
  assert.ok(await action('mission-3').isDisabled())
  await click('mission-2')
  assert.match(await page.locator('h2').innerText(),/赤岩采场/)
  await page.context().close()
  console.log('Campaign progression persisted after reopening the offline file.')
}

async function mobile() {
  const {page,click,mode} = await openGame(true)
  await click('start')
  await click('launch')
  await mode('play')
  const touch = key => page.locator('[data-touch="'+key+'"]')
  const stick = page.locator('#stick')
  await stick.waitFor()
  // CDP supports real concurrent touches, including dragging the joystick
  // while holding down the fire button.
  const cdp = await page.context().newCDPSession(page)
  const send = (type,...touchPoints) => cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  async function center(loc,id) {
    const {x,y,width,height}=await loc.boundingBox()
    return {x:x+width/2,y:y+height/2,id}
  }
  const left=await center(stick,1), right=await center(touch('shoot'),2)
  await send('touchStart',left,right)
  await send('touchMove',{...left,y:left.y-34},right)
  await page.locator('#stick i[style*="translate"]').waitFor()
  await page.waitForTimeout(350)
  await send('touchEnd')
  assert.equal(await stick.locator('i').evaluate(el=>el.style.transform),'')
  for (const id of ['focus','burst','dash']) await touch(id).tap()
  for (const n of [1,2]) await form(page,n,()=>touch('morph').tap())
  for (const id of ['rise','descend']) await touch(id).tap()
  await click('pause')
  await mode('pause')
  await click('home')
  await mode('home')
  await page.context().close()
  console.log('Touch joystick, simultaneous fire, abilities, forms, altitude controls and home passed.')
}

try {
  await desktop()
  await mobile()
  assert.deepEqual(errors,[])
  console.log('No page or console errors.')
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
}
