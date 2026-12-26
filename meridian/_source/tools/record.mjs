// Deterministic, frame-locked screen capture of the built game with Playwright.
// Only DOM controls, input events, browser timing and sound-event taps are used.
import {chromium} from 'playwright-core'
import {route} from './route.mjs'
import fs from 'node:fs'
import path from 'node:path'
const fps=24
const dir=path.resolve('cache/replay')
fs.mkdirSync(dir,{recursive:true})
const want=process.argv.slice(2)
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--autoplay-policy=no-user-gesture-required']})
const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
const cdp=await p.context().newCDPSession(p)
let errors=[]
p.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack)})
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-380))})
await route(p)
await p.addInitScript(()=>{
 let now=1000,ids=0,q=new Map(),frame=-1
 window.logFX=[]
 Object.defineProperty(performance,'now',{value:()=>now})
 window.requestAnimationFrame=cb=>{q.set(++ids,cb);return ids}
 window.cancelAnimationFrame=id=>q.delete(id)
 window.addEventListener('meridian:audio',e=>{if(frame>=0)window.logFX.push({...e.detail,frame})})
 window.advance=(time,key)=>{
  now+=time;frame=key
  const r=[...q.values()];q.clear()
  for(const cb of r)cb(now)
 }
})
const act=a=>p.evaluate(name=>{
 const list=[...document.querySelectorAll('[data-act="'+name+'"]')]
 if(!list.length)throw Error('Missing control '+name)
 list.at(-1).click()
},a)
const doOrder=a=>p.evaluate(name=>document.querySelector('[data-action="'+name+'"]').click(),a)
const update=(n=-1)=>p.evaluate(([n,f])=>window.advance(1000/f,n),[n,fps])
const wait=async (sel)=>p.waitForFunction(s=>document.querySelector(s)!==null,sel,{polling:60,timeout:15000})
async function grab(n){
 await update(n)
 const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:95,fromSurface:true,optimizeForSpeed:true})
 fs.writeFileSync(path.join(dir,String(n).padStart(4,'0')+'.jpg'),Buffer.from(data,'base64'))
}
async function clickWheel(x,y,amount){
 await p.mouse.move(x,y)
 await p.mouse.wheel(0,amount)
}
async function clip(label,first,count,operation){
 if(want.length&&!want.includes(label))return
 const start=Date.now()
 await p.evaluate(()=>window.logFX=[])
 for(let j=0;j<count;j++){
  if(operation)await operation(j)
  await grab(first+j)
  if(j%60===0)console.log(label,j,Math.round((Date.now()-start)*.001)+'s')
 }
 const events=await p.evaluate(()=>window.logFX)
 fs.writeFileSync(path.join(dir,label+'.json'),JSON.stringify(events))
 console.log(label,events.length,'sounds',await p.locator('.mb-score').allTextContents())
}
async function reset(){
 await p.goto('http://meridian.test/',{waitUntil:'load'})
 await p.waitForFunction(()=>!document.getElementById('boot'),null,{polling:50})
 await update();await update()
}
async function exhibit(label,model,start,count){
 if(want.length&&!want.includes(label))return
 await act('arms')
 if(model.includes('-'))await act('arms:'+model.split('-')[0]+'-tank')
 if(model!=='tank')await act('arms:'+model)
 await wait('#model[data-status=ready]')
 await p.evaluate(()=>document.querySelector('[data-viewer=motion]').click())
 await p.waitForTimeout(350)
 await update();await update()
 const box=await p.locator('#model canvas').boundingBox()
 const x=box.x+box.width*.48,y=box.y+box.height*.55
 await p.mouse.move(x,y);await p.mouse.down()
 await clip(label,start,count,j=>p.mouse.move(x+(label==='jet'?1:-1)*83*(.5-.5*Math.cos(j*Math.PI/count)),y+(label==='tank'?5:21)*Math.sin(Math.PI*j/count)))
 await p.mouse.up()
 await act('close')
 await update()
}
async function theatre(label,id,city,sea,first,count,warmup,anchor){
 if(want.length&&!want.includes(label))return
 await act('countries');await act('look:'+id+':0')
 if(id!=='CHN') {await act('new:'+id);await act('fresh:'+id)}
 if(city){await act('cities');await act('loc:'+id+':'+city)}
 await act('war')
 if(sea)await act('war:sea')
 await act(sea?'practice:sea':'practice')
 await wait('.m-battle[data-ready=true]')
 for(let n=0;n<4;n++)await update()
 await doOrder('speed')
 await doOrder('attack')
 for(let n=0;n<Math.round(warmup*fps/2);n++)await update()
 await clip(label,first,count,async j=>{
  if(j>=5&&j<32&&j%2===1)await clickWheel(anchor[0],anchor[1],label==='final'?-39:-34)
  if(label==='land'&&j===40)await doOrder('tank')
  if(label==='sea'&&j===30)await doOrder('ship')
  if(label!=='final'&&j===61)await doOrder('attack')
  if(label==='land'&&j===86){
   await p.mouse.move(190,117)
   await p.mouse.down()
  }
  if(label==='land'&&j>86&&j<=99)await p.mouse.move(190+(j-86)*42,117+(j-86)*26)
  if(label==='land'&&j===100)await p.mouse.up()
  if(label!=='final'&&j===121)await doOrder('all')
  if(label!=='final'&&j===132)await doOrder('attack')
  if(j>=count-19&&j%2===0)await clickWheel(anchor[0],anchor[1],32)
  if(j===Math.floor(count*.64))await doOrder('speed')
 })
 if(await p.locator('[data-action=finish]').count())await doOrder('finish')
 else {await doOrder('retreat');await doOrder('leave')}
 await update()
}
try{
 await reset()
 await clip('map',0,60,async j=>{
   if(j===0){await p.mouse.move(430,302);await p.mouse.down()}
   if(j<54)await p.mouse.move(430+88*(1-Math.cos(Math.PI*j/54)),302+35*Math.sin(Math.PI*j/54))
   if(j===54)await p.mouse.up()
 })
 await exhibit('tank','tank',60,60)
 await exhibit('ship','USA-ship',120,54)
 await exhibit('jet','RUS-jet',174,54)
 await theatre('land','CHN',7,false,228,168,2.3,[670,355])
 await theatre('sea','USA',4,true,396,168,1.6,[628,351])
 await theatre('final','RUS',0,false,564,156,8.65,[745,320])
 if(errors.length)throw new Error(errors.join('\n'))
}finally{await b.close()}
