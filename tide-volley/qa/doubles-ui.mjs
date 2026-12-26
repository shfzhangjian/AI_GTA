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
 await page.screenshot({path:'qa/v5-'+name+'.jpg',quality:94})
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
  await click('[data-id="'+i+'"]');await click('versus')
  console.log(await step(.044));await shot('duel-'+i,0)
  await step(.182);await shot('react-'+i,0)
  await click('skip')
 }
 await click('combo')
 await step(-1.245);await shot('relay',0)
 await step(-.73);await shot('arc',0)
 await step(.045);await shot('tandem',0)
 await step(.16);await shot('tandem2',0)
 await click('skip')
 await page.setViewportSize({width:390,height:844})
 await shot('sm-roster',30)
 await click('combo');await step(.06);await shot('sm-combo',0);await click('skip')
 await page.setViewportSize({width:844,height:390});await shot('short',30)
 await page.evaluate(()=>{
  const picker=inspectVolley.state.picker
  for(const i of [3,2,1,0]){picker.setSlot(i);picker.select([0,2,1,3][i])}
 })
 await click('confirm');await click('start');await shot('short-game')
 await page.setViewportSize({width:390,height:844});await shot('sm-game')
 await page.setViewportSize({width:1280,height:720});await shot('game')
 await page.evaluate(()=>{const a=inspectVolley,m=a.state.match;m.charge[2]=100;m.duo[0]=100;a.auto=true})
 await page.keyboard.press('e')
 assert(await page.evaluate(()=>inspectVolley.state.match.paired))
 await page.keyboard.press('Space')
 const state=await page.evaluate(()=>{
  const a=inspectVolley,m=a.state.match
  for(let n=0;n<400&&!m.focusWindow;n++)a.advance(4)
  return [m.state,m.focusWindow,m.clash?.move,m.events.map(e=>e.action)]
 })
 console.log(state);assert.equal(state[1],true)
 await shot('assist',48)
 await page.keyboard.press('Space')
 assert(await page.evaluate(()=>inspectVolley.state.match.clash.boost>0))
 await page.evaluate(()=>{
  const a=inspectVolley,m=a.state.match
  for(let n=0;n<180&&m.t<m.clash?.at+.046;n++)a.advance(1)
  if(!m.clash?.resolved||m.clash.outcome!=='break')throw Error('assist failed')
 })
 await shot('combo-clash',0)
 assert.equal(errs.length,0)
}finally{await browser.close()}
