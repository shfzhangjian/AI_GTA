import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const path=pathToFileURL('index.html').href
for(const mobile of [false,true]){
 const b=await chromium.launch({executablePath:mobile?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
 const p=await b.newPage({offline:true,viewport:mobile?{width:390,height:844}:{width:1536,height:864},hasTouch:mobile,isMobile:mobile})
 const errs=[],network=[]
 p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())})
 p.on('pageerror',e=>errs.push(e.message))
 p.on('console',x=>{if(x.type()==='error')errs.push(x.text())})
 await p.addInitScript(()=>{
  window.played=[]
  const original=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   window.played.push([this.buffer?.duration,this.context.state,this.loop]);return original.apply(this,args)
  }
 })
 const shot=async n=>{await p.waitForTimeout(250);await p.screenshot({path:'qa/'+(mobile?'touch-':'desktop-')+n+'.jpg',quality:94})}
 const click=async v=>{const el=p.locator('[data-do="'+v+'"]:visible').first();await (mobile?el.tap():el.click())}
 try{
  await p.goto(path);await p.waitForSelector('#loading',{state:'hidden',timeout:18000})
  assert.equal(await p.evaluate(()=>typeof window.inspectVolley),'undefined')
  await p.waitForTimeout(1100);await shot('title')
  await click('start');await shot('waiting')
  if(mobile)await p.tap('#hint')
  else await p.keyboard.press('Space')
  await p.waitForFunction(()=>window.played.length>=3,null,{timeout:9000})
  console.log(mobile?'Touch audio':'Keyboard audio',await p.evaluate(()=>window.played))
  await p.waitForFunction(()=>document.querySelector('#hint').innerText.includes('鱼跃救球！'),null,{timeout:17500})
  if(mobile)await p.tap('#hint')
  else await p.keyboard.press('Space')
  await p.waitForFunction(()=>document.querySelector('#touches').textContent==='5',null,{timeout:4000})
  await p.waitForFunction(()=>document.querySelector('#hint').innerText.includes('扣球！'),null,{timeout:5000})
  await p.waitForTimeout(460)
  if(mobile)await p.touchscreen.tap(310,440)
  else {await p.keyboard.down('ArrowRight');await p.keyboard.press('Space')}
  await p.waitForFunction(()=>document.querySelector('#touches').textContent==='7',null,{timeout:5000})
  await shot('match')
  console.log('Done',network,errs)
  assert.deepEqual(errs,[]);assert.deepEqual(network,[])
 }finally{await b.close()}
}
