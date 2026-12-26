import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import iso from 'i18n-iso-countries'
import {start,tick,summary,objectives,leader} from '../src/sim.js'
import {route} from './route.mjs'
const earth=JSON.parse(readFileSync('dist/geo/world.json','utf8'))
assert.equal(earth.countries.length,195)
assert.equal(new Set(earth.countries.map((c,i)=>leader(c,i)[1])).size,195)
for(const c of earth.countries){
 assert(c.cities.length>0)
 assert(existsSync('dist/flags/'+iso.alpha3ToAlpha2(c.id).toLowerCase()+'.svg'))
 const s=start(c.id)
 for(let j=0;j<12;j++)tick(s)
 assert(s.funds>12800&&s.month===12&&s.raids===2)
 assert.equal(objectives(s).length,3)
}
console.log('Verified countries, distinct fictional names, flags and monthly incomes.')
const host='http://127.0.0.1:18739/'
const serv=spawn(process.platform==='win32'&&existsSync('runtime/node.exe')?'./runtime/node.exe':process.execPath,['tools/serve.cjs','--no-open'],{windowsHide:true})
const errors=[]
let b
try{
 await Promise.race([once(serv.stdout,'data'),once(serv,'exit')])
 const response=await fetch(host)
 assert(response.ok && (await response.text()).includes('经纬纪元'))
 for (const m of ['tank','heli','ifv','city','satellite']){
  const model=await fetch(host+'models/'+m+'.glb')
  assert.equal(model.headers.get('content-type'),'model/gltf-binary')
  assert.equal(Buffer.from(await model.arrayBuffer()).subarray(0,4).toString(),'glTF')
 }
 console.log('Windows runtime and loopback server OK')
 b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-proxy-server']})
 const p=await b.newPage({viewport:{width:1366,height:768}})
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>{errors.push(e.message);console.log('error',e.stack)})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 p.on('console',m=>{if(m.type()==='error')console.log('console',m.text())})
 try{
  await p.goto(host,{timeout:7500})
  console.log('Chrome reached launcher directly')
 }catch{
  console.log('Testing local build via Playwright routes')
  await route(p)
  await p.goto('http://meridian.test/')
 }
 await p.locator('#boot').waitFor({state:'hidden'})
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('meridian-v1')))
 const a=async name=>p.locator('[data-act="'+name+'"]').last().click()
 const t=async name=>p.locator('[data-action="'+name+'"]').first().click()
 const shot=async n=>{await p.waitForTimeout(550);await p.screenshot({path:'qa/'+n+'.png'})}
 const has=async text=>assert((await p.locator('body').innerText()).includes(text),text)
 await a('city');await a('build:1');await a('step')
 const s1=await state()
 assert.equal(s1.month,1)
 assert.equal(s1.towns['CHN-0'][1],2)
 assert.equal(s1.funds,12800-1290+summary(s1).cash)
 await a('tech');await a('learn:5');assert.equal((await state()).tech.length,0)
 await a('learn:4');await a('toOrbit');await a('scan')
 assert.equal((await state()).scanned,1)
 for(let i=0;i<2;i++)await a('step')
 await a('tech');await a('learn:5');await a('close');await a('deploy')
 assert((await state()).deployed)
 await a('arms');await a('arms:heli');await a('buy:heli');assert.equal((await state()).units.heli,3)
 for(const k of ['heli','ifv','tank']){
  await a('arms:'+k)
  await a('photo:'+k)
  await p.waitForFunction(()=>[...document.querySelectorAll('figure img')].every(i=>i.naturalWidth>0))
  await a('arms:'+k)
 }
 await a('close');await a('dip');await a('treaty:AFG');await a('close')
 assert((await state()).treaties.includes('AFG'))
 console.log('Build, month, tech, orbit, recruitment and diplomacy OK')
 await p.reload();await p.locator('#boot').waitFor({state:'hidden'})
 assert((await state()).deployed);await has('2035 年 04 月')
 await a('countries');await p.locator('#filter').fill('日本')
 await a('look:JPN:0');await has('东京')
 await a('cities');await a('loc:JPN:1');await a('war');await a('combat')
 await t('attack');await t('speed')
 await p.waitForTimeout(2200)
 await shot('battle')
 await t('retreat');await t('leave')
 assert.equal((await state()).funds,s1.funds+summary(s1).cash*2-3000-1150-1600-650)
 await a('war');await a('practice');await t('attack');await t('speed')
 await p.waitForTimeout(3200)
 await shot('practice')
 await p.locator('[data-action="finish"]').waitFor({timeout:90000})
 await t('finish')
 await has('联合演习结束')
 console.log('Reload, selection, retreat, live exercise and settlement OK')
 await a('new:JPN');await a('fresh:JPN')
 assert.equal((await state()).id,'JPN')
 assert.equal((await state()).funds,12800)
 await a('policy:JPN');await a('adopt:2');assert.equal((await state()).policy,2)
 await p.setViewportSize({width:390,height:844})
 await a('cities');await a('loc:JPN:1');await a('city');await a('build:2')
 assert.equal((await state()).towns['JPN-1'][2],1)
 await shot('mobile-city')
 assert.deepEqual(errors,[])
 console.log('PASS · browser integration')
}finally{
 if(b)await b.close()
 serv.kill()
}
