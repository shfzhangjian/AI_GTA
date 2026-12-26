import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
const p=await browser.newPage({viewport:{width:1366,height:768}})
const errs=[]
p.on('pageerror',e=>errs.push(e.message))
p.on('console',m=>{if(m.type()==='error')errs.push(m.text())})
const click=s=>p.locator(s.startsWith('[')?s:'[data-do="'+s+'"]').filter({visible:true}).first().click({timeout:4500})
const snap=async n=>{await p.waitForTimeout(310);await p.screenshot({path:'qa/'+n+'.jpg',quality:92})}
const state=()=>p.evaluate(()=>{const a=inspectVolley.state;return {mode:a.mode,panel:a.modal,score:a.match.score,progress:a.match.state,prefs:a.prefs,angle:a.reel?.angle}})
async function advance(n=1){await p.evaluate(n=>inspectVolley.advance(n),n)}
try{
 await p.goto(pathToFileURL('qa/test.html').href)
 await p.waitForFunction(()=>window.inspectVolley)
 await click('dress')
 await click('[data-do=pick][data-index="2"]')
 await snap('pink')
 await click('close')
 await click('place')
 await click('[data-do=pick][data-index="1"]')
 await snap('evening')
 await click('close')
 await click('settings');await click('[data-do=points][data-index="3"]')
 await click('[data-key="bullet"]');await click('[data-key="bullet"]')
 await snap('settings')
 await click('close')
 assert.equal((await state()).prefs.win,3)
 await p.reload();await p.waitForFunction(()=>window.inspectVolley)
 let s=await state()
 assert.equal(s.prefs.theme,1);assert.equal(s.prefs.style,2)
 await click('help');await snap('help');await click('close')
 await click('studio')
 await p.locator('[data-st="category"][data-index="2"]').click()
 await p.locator('[data-action="dive"]').click()
 await p.keyboard.press('t')
 assert.equal(await p.evaluate(()=>inspectVolley.state.studio.phase),.36)
 await snap('dive-studio')
 await p.keyboard.press('Escape')
 await click('start')
 await p.evaluate(()=>{inspectVolley.hold=true;let s=42;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})
 await advance(90)
 assert.equal(await p.evaluate(()=>inspectVolley.state.match.p[0].z),8.52)
 await snap('ready')
 await p.keyboard.press('Space');await advance(95)
 await p.keyboard.press('Escape');await snap('pause');assert.equal((await state()).panel,'pause')
 await click('settings');await click('close');assert.equal((await state()).panel,'pause')
 await click('tactics')
 await click('[data-type="pancake"]')
 await click('[data-type="jumpset"]')
 await click('[data-type="angleblock"]')
 await snap('strategy')
 const choices=(await state()).prefs
 assert.deepEqual([choices.passStyle,choices.setStyle,choices.netStyle],['pancake','jumpset','angleblock'])
 for(const key of ['passStyle','setStyle','netStyle'])await click('[data-key="'+key+'"][data-type="auto"]')
 await click('close');assert.equal((await state()).panel,'pause')
 await click('close')
 await advance(335)
 // No input on the first inbound ball counts as a point to the opponent.
 await advance(70)
 console.log('lost point',await state())
 assert.equal((await state()).score[1],1)
 await p.evaluate(()=>inspectVolley.auto=true)
 for(let i=0;i<3;i++){
  if(i)await p.keyboard.press('Space')
  for(let j=0;j<170;j++){
   await p.evaluate(()=>{
    const a=inspectVolley,m=a.state.match
    for(let k=0;k<12&&a.state.mode==='game'&&!a.state.modal;k++){
     if(!m.armed&&!m.paired){
      if(m.duo[0]===100)a.act('combine')
      else if(m.meter===100)a.act('power')
     }
     if(m.focusWindow&&m.clash.at-m.t<=.119)a.hit()
     a.advance(8)
    }
   })
   if((await state()).mode==='replay')break
  }
  console.log('winner',i,await state())
  assert.equal((await state()).mode,'replay')
  await click('freeze')
  await p.locator('#scrub').evaluate(el=>{el.value='460';el.dispatchEvent(new Event('input',{bubbles:true}))})
  await advance(1)
  await click('angle');await advance(4)
  if(i===0)await snap('side')
  await p.keyboard.press('c');await advance(6)
  if(i===0)await snap('reverse')
  assert.equal((await state()).angle,2)
  await click('skip')
 }
 assert.equal((await state()).panel,'result')
 await snap('victory')
 await click('watch');await advance(20);await click('skip')
 assert.equal((await state()).panel,'result')
 await click('start');await advance()
 assert.deepEqual((await state()).score,[0,0])
 await click('pause');await click('home');await advance()
 await click('watch');await advance(720)
 assert.equal((await state()).mode,'home')
 await click('audio');assert.equal((await state()).prefs.audio,false)
 assert.deepEqual(errs,[])
 console.log('All interactions passed')
}finally{console.log(errs);await browser.close()}
