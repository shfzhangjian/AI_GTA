import {tmpdir} from 'node:os'
import {join} from 'node:path'
// Exercise the portfolio, all of its pages, and the three playable deep links.
// Usage: node tools/test-gallery.mjs http://127.0.0.1:46374/ [--capture]
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const root=process.argv[2],capture=process.argv.includes('--capture')
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  const errs=[]
  page.on('pageerror',e=>errs.push(e.toString()))
  const link=s=>page.locator(s)
  await page.goto(root)
  const n=await link('.card').count()
  assert.equal(await link('.card a[href="./astral-pinball/"]').count(),1)
  assert.equal(await link('.page').count(),Math.ceil(n/9))
  for(let p=1;p<=Math.ceil(n/9);p++){
    await link('.page[data-page="'+p+'"]').click()
    assert.equal(await link('.card:visible').count(),Math.min(n-(p-1)*9,9))
    assert.ok((await link('#page-status').textContent()).endsWith('/ '+n))
  }
  await link('.page[data-page="1"]').click()
  if(capture)await page.screenshot({path:join(tmpdir(),'astral-catalog.png')})
  const game=link('.card a[href="./astral-pinball/"]')
  assert(await game.isVisible())
  await game.click()
  await page.waitForURL('**/astral-pinball/')
  const base=page.url()
  for(const [i,s] of ['sky','sea','lava'].entries()){
    await page.goto(base+'?scene='+s)
    await page.waitForTimeout(1100)
    assert.equal(await link('.realm[aria-pressed="true"]').getAttribute('data-scene'),String(i))
    if(capture)await page.screenshot({path:'preview/'+s+'.jpg',quality:89})
    await page.keyboard.press('Space',{delay:610})
    await page.waitForFunction(()=>Number(document.querySelector('#score').textContent)>0,undefined,{timeout:9000})
    console.log(s,await link('#table').getAttribute('alt'),await link('#score').textContent())
  }
  await page.setViewportSize({width:390,height:844})
  await page.goto(root)
  await link('.card a[href="./astral-pinball/"]').click()
  await page.waitForTimeout(830)
  assert(await link('#launch').isVisible())
  assert.deepEqual(errs,[])
  console.log(n+' games, catalog, keyboard, mobile layout and scene URLs passed')
}finally{await browser.close()}
