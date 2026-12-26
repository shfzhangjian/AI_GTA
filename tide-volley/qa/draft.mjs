import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1366,height:768},offline:true})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
const load=async()=>{await p.goto(pathToFileURL('qa/test.html').href);await p.waitForFunction(()=>window.inspectVolley);await p.evaluate(()=>{inspectVolley.hold=true;let seed=135;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})}
const click=async selector=>p.locator(selector.startsWith('[')?selector:'[data-do='+selector+']').filter({visible:true}).first().click({timeout:6000})
const shot=async(name,n=0)=>{
 await p.evaluate(n=>inspectVolley.advance(n),n)
 await p.waitForTimeout(320)
 await p.screenshot({path:'qa/draft-'+name+'.jpg',quality:94})
}
const res=async(width,height)=>p.setViewportSize({width,height})
const slots=async()=>p.evaluate(()=>inspectVolley.state.picker.preview())
const seek=async(d)=>{
 await p.evaluate(d=>{
  const a=inspectVolley,r=a.state.reel
  const range=document.querySelector('#scrub')
  range.value=(r.highlight.t+d-r.start)/(r.end-r.start)*1000
  range.dispatchEvent(new Event('input',{bubbles:true}))
  a.advance(0)
 },d)
}
try{
 await load()
 await shot('home',10);await click('roster');await shot('lineup',40)
 assert.equal(await p.locator('.rTile').count(),8)
 await click('[data-id="4"]')
 await click('[data-do=slot][data-slot="1"]')
 await click('[data-id="6"]')
 assert.deepEqual((await slots()).slice(0,2),[6,4])
 await click('[data-do=slot][data-slot="2"]');await click('[data-id="5"]')
 await click('[data-do=slot][data-slot="3"]');await click('[data-id="7"]')
 await click('[data-do=slot][data-slot="0"]')
 assert.deepEqual(await slots(),[4,6,5,7])
 await shot('team',38)
 for(const [w,h] of [[390,844],[844,390],[1024,768],[360,640]]){
  await res(w,h);await shot('lineup-'+w,20)
 }
 await res(1366,768)
 for(const s of [0,1,2,3]){
  await click('[data-do=slot][data-slot="'+s+'"]');await click('trial')
  await seek(.036);await shot('power-'+s)
  await click('skip')
 }
 await click('[data-do=slot][data-slot="0"]')
 for(const mode of ['combo','versus']){
  await click(mode)
  await seek(-.176);await shot(mode+'-pre')
  await seek(.054);await shot(mode+'-hit')
  await seek(.15);await shot(mode+'-post')
  await click('skip')
 }
 await click('confirm')
 await load();await shot('home-new',21)
 await click('start')
 assert.deepEqual(await p.evaluate(()=>inspectVolley.state.match.ids),[4,6,5,7])
 await shot('playing',15)
 await p.evaluate(()=>{let a=inspectVolley;a.state.prefs.autoReplay=false;a.state.match.duo[0]=100;a.auto=true})
 await p.keyboard.press('e');await p.keyboard.press('Space')
 const play=async win=>p.evaluate(win=>{
  const a=inspectVolley,m=a.state.match
  for(let n=0;n<100&&!m.celebration;n++){
   if(m.focusWindow)m.focus()
   a.advance(15)
  }
  const h=m.celebration
  if(!h)return false
  while(m.t<h.at-.115)a.advance(4)
  for(let n=0;n<40&&!h.steps.at(-1).played;n++)a.advance(1)
  return [h.steps.at(-1).played,m.won,h.steps.length===2,m.p.map(p=>p.action),h.team,m.pairs]
 },win)
 const won=await play(true);console.log(won)
 assert(won[0]&&won[1]===1&&won[2]);await shot('five')
 await res(390,844);await shot('five-390')
 await res(1366,768)
 await p.keyboard.press('Space');await p.evaluate(()=>{inspectVolley.advance(2);inspectVolley.auto=false})
 await p.keyboard.press('Space')
 const lost=await play(false);console.log(lost);assert(lost[0]&&lost[1]===-1);await shot('other')
 assert.deepEqual(errors,[])
 console.log('Draft and both team interactions OK')
}finally{await b.close()}
