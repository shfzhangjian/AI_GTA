// Run after building the HTML. Two isolated Chrome profiles, no existing save or database.
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {createServer} from 'node:net'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {setTimeout as delay} from 'node:timers/promises'

const preview=process.argv.includes('--preview')
const host='127.0.0.1',probe=createServer()
probe.listen(0,host)
await once(probe,'listening')
const port=probe.address().port,origin='http://'+host+':'+port
await new Promise(r=>probe.close(r))
const dir=mkdtempSync(join(tmpdir(),'berry-browser-db-'))
const shots=mkdtempSync(join(tmpdir(),'berry-browser-shots-'))
const child=spawn(process.execPath,[fileURLToPath(new URL('./server.mjs',import.meta.url))],{
 env:{...process.env,ISLAND_DATA:dir,PORT:String(port),HOST:host},stdio:['ignore','pipe','inherit']
})
let browser,desktop,mobile
const errors=[]
const kill=()=>{if(child.exitCode===null&&!child.signalCode)child.kill()}
process.on('exit',kill)
process.on('SIGINT',()=>process.exit(130))
process.on('SIGTERM',()=>process.exit(143))
async function open(phone){
 const context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1366,height:852},isMobile:phone,hasTouch:phone})
 const p=await context.newPage()
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>{errors.push(e.stack);console.error(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,180))})
 await p.goto(origin)
 await p.locator('[data-a="online"]').waitFor()
 return p
}
const click=(p,s)=>p===mobile?p.locator(s).first().tap():p.locator(s).first().click()
const a=(p,k)=>click(p,'[data-a="'+k+'"]')
const n=(p,k)=>click(p,'#islands [data-n="'+k+'"]')
const swap=(p,k)=>click(p,'[data-swap="'+k+'"]')
const net=(p,k)=>click(p,'#netBar [data-n="tab:'+k+'"]')
const shot=async(p,s)=>{
 await delay(260)
 await p.screenshot({path:join(shots,s+'.png'),mask:[p.locator('#isRoom')],maskColor:'#fff6d8'})
}
async function faceForward(p,ms){
 if(!preview)return
 await p.keyboard.down('s');await delay(ms);await p.keyboard.up('s')
}
const wait=(p,s)=>p.locator(s).first().waitFor()
const hidden=(p,s)=>p.locator(s).first().waitFor({state:'hidden'})
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('strawberry.meadow.save.1')))
const waitText=(p,s,t)=>p.waitForFunction(([s,t])=>document.querySelector(s)?.textContent.includes(t),[s,t])
async function stock(p,k,farm,bank){
 await p.waitForFunction(([k,f,b])=>{
  const buttons=document.querySelector('[data-n="put:'+k+'"]')?.parentElement
  return buttons&&+buttons.previousElementSibling.textContent===b&&+buttons.previousElementSibling.previousElementSibling.textContent===f&&!buttons.querySelector('[data-n^="take:"]').disabled
 },[k,farm,bank])
}
async function play(kind){
 await n(desktop,'queue:'+kind);await wait(mobile,'.is-team')
 await n(mobile,'queue:'+kind)
 await wait(desktop,'#islands [data-n="start"]:enabled');await n(desktop,'start')
 for(const p of [desktop,mobile]){
  await wait(p,'.pg-'+kind)
  assert.equal(await p.locator('.pg-score').count(),2)
  await hidden(p,'.pg-center')
 }
 if(kind==='pairs'){
  await click(mobile,'[data-card="0"]')
  await wait(desktop,'[data-card="0"].pg-up')
  assert.equal(await desktop.locator('[data-card="0"] em').textContent(),'桃子糖')
  await click(desktop,'[data-card="2"]')
  await wait(mobile,'[data-card="2"].pg-up')
  assert.equal(await desktop.locator('.pg-card').count(),12)
 }else{
  await wait(mobile,'.pg-drop')
  await desktop.keyboard.down('ArrowLeft');await delay(410);await desktop.keyboard.up('ArrowLeft')
  await mobile.waitForFunction(()=>parseFloat(document.querySelector('.pg-score:not(.pg-me) em').style.left)<44)
 }
 await Promise.all([shot(mobile,kind+'-mobile'),shot(desktop,kind)])
 await click(kind==='fruit'?mobile:desktop,'.pg-back')
 for(const p of [desktop,mobile]){
  await hidden(p,'.pg-match')
  await wait(p,'[data-n="queue:'+kind+'"]:enabled')
 }
 console.log(kind,'both players joined, shared play and left')
}
async function run(){
 console.log('Screenshots:',shots)
 await new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(new Error('Server startup timed out')),8000)
  child.once('error',reject)
  child.once('exit',code=>{clearTimeout(timeout);reject(new Error('Server exited before startup: '+code))})
  child.stdout.once('data',()=>{clearTimeout(timeout);resolve()})
 })
 const res=await fetch(origin)
 assert.ok(res.ok)
 assert.ok((await res.text()).includes('isRoom'),'Build the multiplayer client before running this test')
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})
 ;[desktop,mobile]=await Promise.all([open(false),open(true)])
 await a(mobile,'maps');await a(mobile,'visit:snow')
 await waitText(mobile,'[data-a="maps"]','雪糖小镇')
 await desktop.keyboard.down('a');await delay(1140);await desktop.keyboard.up('a')
 await faceForward(desktop,365)
 await a(desktop,'online');await desktop.fill('#isName','莓莓酱');await n(desktop,'create')
 await wait(desktop,'#isRoom')
 const code=(await desktop.locator('#isRoom').textContent()).replace(/\s/g,'')
 assert.match(code,/^[A-Z2-9]{8}$/)
 await n(desktop,'tab:invite');await wait(desktop,'#isQR')
 assert.ok((await desktop.inputValue('#isLink')).endsWith('#room='+code))
 await n(desktop,'tab:friends')
 await a(mobile,'online');await mobile.fill('#isName','桃子糖');await mobile.fill('#isCode',code)
 await n(mobile,'enter')
 for(const p of [desktop,mobile])await wait(p,'#islands .is-person:nth-child(2)')
 await shot(desktop,'friends');await shot(mobile,'friends-mobile')
 await n(desktop,'close')
 await click(mobile,'[data-n^="go:"]')
 await wait(mobile,'#hud.guest-mode');await waitText(mobile,'[data-a="maps"]','莓莓溪谷')
 await waitText(desktop,'.bm-name span','桃子糖');await waitText(mobile,'.bm-name span','莓莓酱')
 await wait(desktop,'.bm-name');await wait(mobile,'.bm-name')
 const before=await desktop.locator('.bm-name').boundingBox()
 const pad=await mobile.locator('#pad').boundingBox()
 const cdp=await mobile.context().newCDPSession(mobile)
 const touch=(type,fx=.5)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:pad.x+fx*pad.width,y:pad.y+pad.height*.5,id:1}]})
 await touch('touchStart');await touch('touchMove',.1);await delay(440);await touch('touchEnd')
 await desktop.waitForFunction(x=>Math.abs(document.querySelector('.bm-name').getBoundingClientRect().x-x)>9,before.x)
 await faceForward(mobile,390)
 if(preview){await shot(desktop,'together');await shot(mobile,'together-mobile')}
 await net(mobile,'talk');await mobile.fill('#isSay','一起摘草莓吧');await n(mobile,'chat')
 await waitText(desktop,'.bm-speech span','一起摘草莓吧')
 await wait(desktop,'.bm-speech');await shot(desktop,'chat-bubble')
 await net(desktop,'talk');await waitText(desktop,'.is-message span','一起摘草莓吧')
 await n(desktop,'quick:3');await wait(mobile,'.is-message:not(.self)')
 await shot(mobile,'chat-mobile');await n(mobile,'close')
 console.log('Creation, join, visits, touch movement, chat bubbles and replies passed')
 await n(desktop,'close')
 await a(desktop,'tool:basket');await a(desktop,'all');await a(desktop,'tool:hand')
 const farm=(await state(desktop)).bag.carrot
 assert.ok(farm>0)
 await net(desktop,'friends');await n(desktop,'tab:stock');await stock(desktop,'carrot',farm,3)
 await n(desktop,'put:carrot');await stock(desktop,'carrot',farm-1,4)
 await n(desktop,'take:carrot');await stock(desktop,'carrot',farm,3)
 await n(desktop,'tab:friends');await click(desktop,'[data-n^="ask:"]')
 await n(mobile,'accept')
 await swap(desktop,'plus:carrot');await swap(mobile,'ten:coins')
 await wait(desktop,'.swap-theirs [title="金币"]');await wait(mobile,'.swap-theirs [title="胡萝卜"]')
 await swap(desktop,'confirm');await wait(mobile,'.swap-theirs.swap-ready')
 await swap(mobile,'plus:coins');await hidden(desktop,'.swap-mine.swap-ready')
 await waitText(desktop,'.swap-theirs .swap-goods','11')
 await Promise.all([shot(desktop,'swap'),shot(mobile,'swap-mobile')])
 await swap(desktop,'confirm');await wait(mobile,'.swap-theirs.swap-ready');await swap(mobile,'confirm')
 for(const p of [desktop,mobile]){
  await hidden(p,'.swap-layer');await net(p,'friends');await n(p,'tab:stock')
 }
 await stock(desktop,'coins',360,71);await stock(mobile,'coins',360,49)
 await stock(desktop,'carrot',farm,2);await stock(mobile,'carrot',0,4)
 await n(mobile,'take:carrot');await stock(mobile,'carrot',1,3)
 await shot(mobile,'stock-mobile')
 console.log('Transfers, corrected offer, both confirmations and exchanged balances passed')
 for(const p of [desktop,mobile])await n(p,'tab:games')
 await play('pairs');await play('fruit')
 await n(mobile,'close');await a(mobile,'homeIsland')
 await hidden(mobile,'#hud.guest-mode');await waitText(mobile,'[data-a="maps"]','雪糖小镇')
 await hidden(desktop,'.bm-name')
 const after=await state(mobile)
 assert.equal(after.current,'snow');assert.equal(after.bag.carrot,1)
 await n(desktop,'close')
 await shot(mobile,'home-mobile')
 assert.deepEqual(errors,[])
 console.log('Return home preserved map and received goods. Dual-browser QA passed.')
}
try{await run()}catch(e){
 for(const [k,p] of [['desktop',desktop],['mobile',mobile]])if(p&&!p.isClosed()){
  await shot(p,'failure-'+k).catch(()=>{})
  console.error(k,(await p.locator('body').innerText()).slice(0,480))
 }
 throw e
}finally{
 if(!child.signalCode&&child.exitCode===null){
  const exit=once(child,'exit');kill();await exit
 }
 rmSync(dir,{recursive:true,force:true})
 await browser?.close()
}
