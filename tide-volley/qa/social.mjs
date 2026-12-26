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
 await p.waitForTimeout(100)
 await p.screenshot({path:'qa/social-'+name+'.jpg',quality:94})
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
 await load();await click('roster');await shot('team',13)
 const full=process.argv.includes('--full')
 const view=async(duo,cmd,name,times)=>{
  await p.evaluate(([me,mate])=>{
   const v=inspectVolley.state.picker
   v.setSlot(0);v.select(me);v.setSlot(1);v.select(mate);v.setSlot(0)
  },duo)
  await click(cmd)
  assert.equal(await p.evaluate(()=>inspectVolley.state.reel.reaction.loss),cmd==='encourage')
  await p.evaluate(()=>inspectVolley.advance(5))
  for(const [ix,t] of times.entries()){
   const d=await p.evaluate(t=>{
    const r=inspectVolley.state.reel
    return t==='first'?r.reaction.steps[0].at-r.highlight.t:t==='intro'?.076-r.highlight.t:t==='out'?r.end-.083-r.highlight.t:t
   },t)
   await seek(d);await shot(name+ix)
  }
  if(full){
   await click('angle');await seek(.007);await shot(name+'-close')
   await click('angle');await shot(name+'-wide')
  }
  await click('skip')
 }
 await view([0,1],'celebrate','hug',['intro','first',0,'out'])
 await view([0,3],'celebrate','jump',['first',-.204,0,.195])
 await view([4,6],'encourage','loss',['intro',-.32,0,.42,'out'])
 await view([0,2],'celebrate','high',['first',0])
 await view([1,5],'celebrate','double',[0])
 await view([0,2],'encourage','retry',[0])
 await view([5,7],'celebrate','ice',[0])
 for(const [w,h] of [[390,844],[844,390],[1024,768],[360,640],[768,1024]]){
  await res(w,h);await shot('lineup-'+w,20)
  const ok=await p.evaluate(()=>{
   const a=document.querySelector('.rDuet').getBoundingClientRect()
   const b=document.querySelector('.rBoard').getBoundingClientRect()
   return [a.left,a.right,a.top,a.bottom,b.top,b.right]
  });console.log(w,ok)
  await click('celebrate')
  await seek(0);await shot('frame-'+w)
  await click('skip')
 }
 assert.deepEqual(errors,[])
 console.log('Reactions OK')
}finally{await b.close()}
