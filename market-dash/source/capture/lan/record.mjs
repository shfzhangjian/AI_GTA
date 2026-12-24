// Frame-locked multicamera recording. The normal Node host, QR decoder, WebSockets,
// touch HUD, renderer and gameplay rules are all used. Only the clocks are driven
// by the capture process. Inputs come from clicks and touch events on the game UI.
import {chromium} from 'playwright'
import {build} from 'esbuild'
import {fork} from 'node:child_process'
import {readFileSync as read,writeFileSync as write,mkdirSync,cpSync} from 'node:fs'
import {once} from 'node:events'
import {PNG} from 'pngjs'
import jsqr from 'jsqr'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'

const base=resolve('capture/lan'),dir=base+'/raw',work=base+'/work'
const pilot=process.argv.includes('--pilot'),port=Number(process.env.FILM_PORT||15527)
const pages=[],cdp=new Map(),log=[],boxes={},fail=[]
const label=['host','buyer','stock','till']
for(const path of [dir,work])mkdirSync(path,{recursive:true})
const file=(k,i)=>dir+'/'+k+(i==null?'':'-'+String(i).padStart(4,'0'))+'.jpg'
cpSync('dist/局域网联机/web',work+'/web',{recursive:true})
let source=read('src/host.js','utf8')
const a=source.indexOf('setInterval(()=>{\n const now=performance.now()'),b=source.indexOf('http.on(\'error\'',a)
assert.ok(a>0&&b>a)
const tick=source.slice(a,b).replace('setInterval(()=>{\n const now=performance.now()',`process.on('message',()=>{`)
 .replace('const dt=Math.min(.2,(now-r.last)/1000);r.last=now','const dt=1/30+1e-12,now=(r.last+=1000/30)')
 .replace('if(now>=r.next||r.run.done)','if(true)')
 .replace('},10)','process.send(true)\n})')
// A fresh authoritative packet each captured frame avoids camera sampling jitter.
// The 90 Hz simulation and all action/validation code are unchanged.
source=source.slice(0,a)+tick+source.slice(b)
await build({stdin:{contents:source,resolveDir:resolve('src')},outfile:work+'/server.cjs',bundle:true,platform:'node',format:'cjs',target:'node18',external:['bufferutil','utf-8-validate']})
await build({entryPoints:['src/main.js'],bundle:true,format:'esm',target:'es2022',outfile:work+'/web/game.js',plugins:[{name:'capture',setup(b){
 b.onLoad({filter:/src\/main\.js$/},a=>({contents:read(a.path,'utf8')
   .replaceAll('requestAnimationFrame(frame)','window.advance=frame')
   .replace('Math.max(.001,Math.min(.066,(ms-last)/1000))','1/30')
   .replace('let game=null','let game=null;window.round=()=>game?.run')
   .replace('receive:data=>game?.receive(data)','receive:data=>{window.packet=data.time;game?.receive(data)}')
 }))
 b.onLoad({filter:/src\/store\.js$/},a=>({contents:read(a.path,'utf8').replace('?1.35:1.75','?2:1.75')}))
 b.onLoad({filter:/src\/game\.js$/},a=>({contents:read(a.path,'utf8').replace('return {frame,key,click,action,follow','return {run,frame,key,click,action,follow')}))
}}]})
const server=fork(work+'/server.cjs',[],{env:{...process.env,PORT:String(port)},silent:true})
server.stderr.on('data',d=>process.stderr.write(d))
await once(server.stdout,'data')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-proxy-server','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})
let frame=0,hero=0
async function setup(url,phone){
 const page=await browser.newPage(phone?{isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:2}:{viewport:{width:1440,height:810},deviceScaleFactor:4/3})
 pages.push(page)
 page.on('pageerror',err=>{console.error(err);fail.push(err.message)})
 page.setDefaultTimeout(12000)
 cdp.set(page,await page.context().newCDPSession(page))
 await page.goto(url)
 await page.locator('#load').waitFor({state:'detached'})
 await page.addStyleTag({content:'*{cursor:none!important}button:hover{transform:none!important}.toast{display:none!important} input{caret-color:transparent}'})
 return page
}
async function snap(page,id,n,quality=96){
 const clip={x:0,y:0,...page.viewportSize(),scale:page===pages[0]?4/3:2}
 const {data}=await cdp.get(page).send('Page.captureScreenshot',{format:'jpeg',quality,fromSurface:true,clip})
 write(file(id,n),Buffer.from(data,'base64'))
}
async function still(page,id,keys=[]){
 await sleep(215)
 boxes[id]=await page.evaluate(keys=>{
  const el=k=>document.querySelector(k[0]==='.'?k:'[data-act="'+k+'"]')
  return Object.fromEntries(keys.map(k=>{const r=el(k)?.getBoundingClientRect();return [k,r&&[r.x,r.y,r.width,r.height]]}))
 },keys)
 await snap(page,id,null,99)
}
function note(action){
 console.log(frame,action)
 log.push({frame,action})
}
const btn=(p,action)=>p.locator('[data-act="'+action+'"]').first()
async function tap(p,action,game=false){
 const t=btn(p,action)
 if(game){
  const b=await t.boundingBox()
  assert.ok(b,'missing '+action)
  log.push({frame,key:action,view:label[pages.indexOf(p)],xy:[(b.x+b.width/2)*2,(b.y+b.height/2)*2]})
 }
 if(p===pages[0])await t.click()
 else await t.tap()
 await sleep(30)
}
const state=()=>pages[1].evaluate(()=>{
 const r=window.round(),[p,s,c]=r.players
 return {time:r.time,x:p.x,z:p.z,bag:p.bag.map(i=>[i.id,i.paid]),auto:!!p.auto,audit:p.audit?.k,checkout:p.finish,stock:[s.x,s.z,s.adjust?.value,s.actions],cash:[c.counterIndex,c.actions],done:r.done}
})
async function frames(count,cams=[1]){
 for(let i=0;i<count;i++){
  if(fail.length)throw Error(fail.join(' / '))
  const response=once(server,'message')
  server.send(1);await response
  const k=frame++
  await Promise.all(pages.map(async (p,id)=>{
   const render=cams.includes(id)||k%5===0||k<4||k>715
   if(!render)return
   const arrived=await p.evaluate(async f=>{
    if(window.packet==null&&!window.round())throw Error('match has not started')
    // The last payment stops further simulation packets.
    for(let n=0;!window.round().done&&window.packet+1e-5<(f+1)/30&&n<100;n++)await new Promise(r=>setTimeout(r,2))
    window.advance((f+1)*1000/30)
    return window.round().done||Math.abs(window.packet-(f+1)/30)<.001
   },k)
   if(!arrived)throw Error('missed host snapshot '+k+' on '+id)
   if(cams.includes(id)&&(!pilot||k%17===0||count>5&&(i===0||i===count-1)))await snap(p,label[id],k)
  }))
  if(k%60===0)console.log('frame',k,JSON.stringify(await state()))
 }
}
async function until(stop,limit,cams){
 for(let i=0;i<limit;i++){
   await frames(1,cams)
   const v=await state()
   if(stop(v))return v
 }
 throw Error('timing limit '+JSON.stringify(await state()))
}
try{
 const host=await setup('http://127.0.0.1:'+port+'/',false)
 await tap(host,'season');await tap(host,'theme:spring')
 const drawHero=()=>host.evaluate(n=>window.advance(1000*n/30),++hero)
 await drawHero();await still(host,'home')
 // Record the actual animated menu set behind the title without its buttons.
 await host.evaluate(()=>document.querySelector('.home').style.visibility='hidden')
 for(let i=0;i<(pilot?3:108);i++){await drawHero();await snap(host,'hero',i,98)}
 await host.evaluate(()=>document.querySelector('.home').style.visibility='')
 await tap(host,'lan');await tap(host,'net:create')
 await host.locator('.matrix').waitFor()
 await tap(host,'net:watch')
 await tap(host,'layout');await tap(host,'slot:4');await tap(host,'stock:melon')
 await tap(host,'slot:10');await still(host,'shelf',['saveLayout'])
 await tap(host,'saveLayout')
 await tap(host,'mission');await tap(host,'del:3')
 await still(host,'task',['saveTask'])
 await tap(host,'saveTask')
 await host.locator('.matrix').waitFor()
 await still(host,'room',['.matrix','.roomCard','.roomCode','.copyLink'])
 const code=await host.locator('.roomCode b').innerText()
 const photo=PNG.sync.read(await host.locator('.matrix').screenshot())
 const link=jsqr(new Uint8ClampedArray(photo.data),photo.width,photo.height)?.data
 assert.ok(link?.endsWith('/#join='+code))
 assert.notEqual(new URL(link).hostname,'127.0.0.1')
 note('QR decoded from host screen and validated')
 const join=async (name,id)=>{
   const p=await setup(link,true)
   await p.locator('#joinName').fill(name)
   await still(p,'join'+id,['net:join','.door'])
   await tap(p,'net:join')
   await p.locator('.visiting').waitFor()
   return p
 }
 const buyer=await join('小满',1),stock=await join('阿梅',2),till=await join('老周',3)
 await Promise.all([buyer,stock,till].map((p,i)=>still(p,'choose'+(i+1),['net:id:student','net:job:stock','net:job:cashier','net:cart:swift','net:ready'])))
 await tap(buyer,'net:id:student')
 await still(buyer,'student',['net:cart:swift'])
 await tap(buyer,'net:cart:swift')
 await still(buyer,'swift',['net:ready'])
 await tap(stock,'net:job:stock')
 await still(stock,'clerk',['net:ready'])
 await tap(till,'net:job:cashier')
 await Promise.all([buyer,stock,till].map((p,i)=>still(p,'picked'+(i+1),['net:ready'])))
 for(const p of [buyer,stock,till])await tap(p,'net:ready')
 await host.locator('.roomFoot:has-text("全员准备")').waitFor()
 await Promise.all([buyer,stock,till].map((p,i)=>still(p,'ready'+(i+1),['net:ready'])))
 await still(host,'ready',['net:start','.roomCard','.copyLink'])
 write(work+'/boxes.json',JSON.stringify(boxes,null,2))
 for(const p of [buyer,stock,till])await p.setViewportSize({width:960,height:540})
 await tap(host,'net:start')
 await Promise.all(pages.map(p=>p.waitForFunction(()=>window.round()!=null)))
 await frames(10,[0,1,2,3])
 note('Launch 3 players in the spring market')
 await tap(buyer,'g:0:pin:milk',true)
 await until(v=>v.bag.length===1,130,[0,1])
 note('milk in cart')
 await frames(29,[0,1])
 await tap(buyer,'g:0:pin:bread',true)
 await until(v=>v.bag.length===2,160,[0,1])
 note('bread in cart')
 await frames(31,[0,1,2])
 const stick=await stock.locator('.touch-stick').boundingBox()
 const input=(type,...touchPoints)=>cdp.get(stock).send('Input.dispatchTouchEvent',{type,touchPoints})
 const pt={x:stick.x+stick.width/2,y:stick.y+stick.height/2,id:1}
 await input('touchStart',pt)
 await input('touchMove',{...pt,y:pt.y-47})
 await until(v=>v.stock[1]<7.26,60,[2,0])
 await input('touchEnd')
 await frames(18,[2,1])
 note('stock reaches the apple shelf')
 await tap(stock,'g:1:use',true)
 await frames(24,[2])
 for(let i=0;i<2;i++){await tap(stock,'g:1:next',true);await frames(17,[2])}
 assert.equal((await state()).stock[2],8.8)
 await tap(stock,'g:1:use',true)
 await frames(3,[1,2])
 note('price changed to 8.80')
 await frames(42,[2,1,0])
 await tap(buyer,'g:0:pin:apple',true)
 await until(v=>v.bag.length===3,150,[0,1,2])
 note('apple in cart')
 assert.equal((await state()).bag[2][1],8.8)
 await frames(53,[0,1,2])
 note('cashier turns to desk 2')
 await tap(till,'g:2:desk:1',true)
 await frames(37,[1,3])
 await tap(till,'g:2:use',true)
 note('double scan armed')
 await frames(46,[1,3])
 await tap(buyer,'g:0:cash',true)
 note('deliver to desk 2')
 await until(v=>!v.auto,160,[0,1,3])
 await frames(16,[0,1,3])
 note('reach checkout')
 if(frame<605){
  await tap(buyer,'g:0:use',true)
  await frames(24,[0,1,3])
  note('waiting behind NPCs')
 }
 // Wait until the NPC queue clears. Align the demonstration with the
 // game's normal rotating choice of receipt line, without modifying it.
 while(frame<659 || Math.floor(frame/30)%3!==2||frame%30<5)await frames(1,[1,3])
 assert.ok(frame<888,JSON.stringify(await state()))
 await tap(buyer,'g:0:use',true)
 await frames(4,[0,1,3]);note('receipt')
 assert.equal((await state()).audit,2)
 await frames(101,[1])
 await tap(buyer,'g:0:verify:2',true)
 note('correct wrong line')
 await frames(39,[1,3])
 assert.equal((await state()).audit,undefined)
 await tap(buyer,'g:0:use',true)
 note('confirm payment')
 await frames(100,[0,1,3])
 assert.ok((await state()).done)
 await still(buyer,'winner')
 await still(host,'summary')
 note('results')
 write(work+'/events.json',JSON.stringify({log,result:await state(),fail},null,2))
 console.log('Complete',frame)
}finally{
 await browser.close()
 server.kill()
}
