import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
try {
  const p=await browser.newPage({viewport:{width:1366,height:768},offline:true})
  p.setDefaultTimeout(6200)
  p.on('pageerror',e=>errors.push(e.stack))
  p.on('requestfailed',req=>errors.push(req.url().slice(0,60)))
  await p.goto(pathToFileURL(resolve('index.html')).href)
  await p.evaluate(()=>document.fonts.ready)
  assert.equal(await p.evaluate(()=>[...document.images].every(i=>i.naturalWidth>0)),true)
  await p.click('button[data-do=online]')
  await p.locator('dialog[open][data-id=offline]').waitFor()
  await p.click('.close')
  await p.click('[data-do=solo]')
  await p.click('[data-do=startSolo]')
  await p.waitForTimeout(3800)
  await p.keyboard.press('Space')
  await p.waitForFunction(()=>+document.querySelector('#score').textContent>0)
  assert.deepEqual(errors,[])
  console.log('PASS offline images, lobby, AI, score & controls')
}finally{await browser.close()}
