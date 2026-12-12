// Exercise the actual bundled server and file:// launcher on its default port.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'
const check=async()=>{try{return (await fetch('http://127.0.0.1:8787/ready')).ok}catch{return false}}
if(await check())throw Error('请在没有其他房间运行时测试启动器')
const dir=mkdtempSync(join(tmpdir(),'berry-launch-'))
const server=spawn(process.execPath,['net/launch.mjs','--no-open'],{env:{...process.env,ISLAND_DATA:dir},stdio:'inherit'})
let browser
try{
 for(let i=0;i<50&&!await check();i++)await wait(200)
 assert.ok(await check())
 browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const a=await browser.newPage({viewport:{width:1280,height:800}})
 const b=await browser.newPage({viewport:{width:390,height:844}})
 for(const p of [a,b]){
  p.setDefaultTimeout(8500)
  p.on('pageerror',console.error)
 }
 const tap=(p,n)=>p.locator('[data-n="'+n+'"]').last().click()
 const btn=(p,n)=>p.locator('[data-a="'+n+'"]').last().click()
 await a.goto(pathToFileURL('release/莓莓小农场.html').href)
 await btn(a,'online');await a.locator('#isName').fill('麦芽糖');await tap(a,'create')
 await tap(a,'tab:invite')
 const address=await a.locator('#isLink').inputValue()
 assert.ok(address.match(/^http:.+8787\/#room=[A-Z2-9]{8}$/))
 const qr=await a.locator('#isQR').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.filter((v,i)=>i%4===0&&v<128).length)
 assert.ok(qr>2000)
 await b.goto(address)
 assert.equal(await b.locator('#isCode').inputValue(),address.split('=')[1])
 await b.locator('#isName').fill('草莓糖')
 await tap(b,'enter');await tap(a,'tab:friends')
 await b.locator('[data-n^="go:"]').first().click()
 await a.locator('.bm-name').waitFor()
 await tap(a,'close')
 await btn(a,'maps');await btn(a,'visit:snow')
 await b.waitForFunction(()=>document.querySelector('#name')?.textContent==='雪糖小镇')
 await b.locator('.bm-name').waitFor()
 await btn(a,'profile');await a.locator('#farmname').fill('糖霜冰雪岛');await btn(a,'rename');await btn(a,'close')
 await b.waitForFunction(()=>document.querySelector('#name').textContent==='糖霜冰雪岛')
 await btn(a,'online');await tap(a,'tab:invite')
 writeFileSync(join(dir,'invite.json'),JSON.stringify({at:Date.now(),url:'https://launch-check.trycloudflare.com'}))
 await a.waitForFunction(()=>document.querySelector('#isLink').value.startsWith('https://launch-check.'))
 rmSync(join(dir,'invite.json'))
 await a.waitForFunction(()=>document.querySelector('#isLink').value.startsWith('http://'))
 await tap(a,'tab:friends');await tap(a,'tab:leave');await tap(a,'exit')
 await b.waitForFunction(()=>!document.querySelector('#hud').classList.contains('guest-mode'))
 assert.equal(await b.locator('#name').textContent(),'莓莓小农场')
 console.log('Bundled server, local file, LAN invitation, QR, live map, rename, simulated link update and home restore passed')
}finally{
 server.kill('SIGINT')
 if(server.exitCode===null&&server.signalCode===null)await Promise.race([once(server,'exit'),wait(2700)])
 rmSync(dir,{recursive:true,force:true})
 await browser?.close()
}
