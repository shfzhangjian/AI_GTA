import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
const errs=[]
page.on('pageerror',e=>{console.error(e);errs.push(e.message)})
page.on('console',m=>{if(m.type()==='error'){console.log(m.text());errs.push(m.text())}})
const click=s=>page.locator(s.startsWith('[')?s:'[data-do="'+s+'"]').filter({visible:true}).first().click({timeout:4000})
const shot=async(name,frames=12)=>{
 await page.evaluate(n=>inspectVolley.advance(n),frames)
 await page.waitForTimeout(350)
 await page.screenshot({path:'qa/v3-'+name+'.jpg',quality:94})
}
const step=async delta=>page.evaluate(d=>{
 const a=inspectVolley,r=a.state.reel
 for(let i=0;i<300&&r.t<r.highlight.t+d&&a.state.mode==='replay';i+=1)a.advance(1)
 return [a.state.mode,r.t-r.highlight.t,r.highlight.action]
},delta)
try{
 await page.goto(pathToFileURL('qa/test.html').href);await page.waitForFunction(()=>window.inspectVolley,null,{timeout:10000})
 await page.evaluate(()=>inspectVolley.hold=true)
 await shot('title');await click('roster');await shot('roster')
 for(let i=0;i<4;i++){
  await click('[data-id="'+i+'"]')
  await shot('select-'+i,36)
  await click('trial')
  console.log(i,await step(.034))
  await shot('shot-'+i,0)
  await step(.153)
  await shot('follow-'+i,0)
  await page.keyboard.press('Space')
  await shot('back-'+i)
  assert.equal(await page.evaluate(()=>inspectVolley.state.mode),'roster')
 }
 await click('confirm');await shot('luna')
 await click('dress');await click('[data-index="0"]');await shot('dress');await click('close')
 await page.reload();await page.waitForFunction(()=>window.inspectVolley)
 assert.equal(await page.evaluate(()=>inspectVolley.state.prefs.hero),3)
 assert.equal(await page.evaluate(()=>inspectVolley.state.prefs.style),0)
 await page.evaluate(()=>inspectVolley.hold=true)
 await page.setViewportSize({width:390,height:844})
 await shot('mobile');await click('roster');await click('[data-id="1"]');await shot('mobile-roster',23)
 await click('trial');await step(.034);await shot('mobile-hit',0);await click('skip')
 await page.setViewportSize({width:844,height:390});await shot('short',30)
 await click('confirm');await shot('short-title',30);await click('start');await shot('match')
 assert.deepEqual(errs,[])
}finally{await browser.close()}
