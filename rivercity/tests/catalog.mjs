import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
const remote=process.argv[2]
const paths={'/AI_GTA/':'../index.html','/AI_GTA/rivercity/':'index.html','/AI_GTA/rivercity/index.html':'index.html'}
let server,base=remote
if(!remote){
 server=createServer((req,res)=>{
  const path=paths[new URL(req.url,'http://localhost').pathname]
  if(!path){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(readFileSync(path))
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 base='http://127.0.0.1:'+server.address().port+'/AI_GTA/'
}
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1366,height:768}})
 p.on('pageerror',e=>{throw e})
 p.setDefaultTimeout(17000)
 const home=await p.goto(base)
 assert.ok(home.ok())
 const count=await p.locator('.card').count()
 const indices=await p.locator('.card').evaluateAll(cards=>cards.map(c=>Number(c.dataset.index)))
 assert.deepEqual(indices,Array.from({length:count},(_,i)=>i))
 assert.equal(await p.locator('.card:not([hidden])').count(),9)
 assert.match(await p.locator('.section-bar').textContent(),new RegExp(count+' 个体验'))
 assert.equal(await p.locator('.page').count(),Math.ceil(count/9))
 const card=p.locator('article').filter({has:p.locator('a[href="./rivercity/"]')})
 const actions=card.locator('nav a')
 assert.equal(await actions.count(),4)
 await p.locator('.page').last().click()
 assert.equal(await p.locator('.card:not([hidden])').count(),count%9||9)
 await p.locator('.page').first().click()
 await p.screenshot({path:'tests/portal.png'})
 const [file]=await Promise.all([p.waitForEvent('download'),actions.nth(2).click()])
 assert.equal(file.suggestedFilename(),'澜江市.html')
 assert.ok(readFileSync('index.html').equals(readFileSync(await file.path())))
 for(const i of [0,1]){
   await actions.nth(i).click()
   await p.waitForSelector('#loading',{state:'detached'})
   const night=p.locator('[data-a="night"]')
   assert.equal(await night.getAttribute('aria-label'),i?'切换日景':'切换夜景')
   await p.keyboard.press('Space')
   await p.locator('[data-a="cat:1"]').click()
   await p.locator('[data-a="tool:flat"]').click()
   await p.keyboard.press('Escape')
   await p.goto(base)
 }
 console.log('Catalog verified:',base,count,'entries. Both play links and the offline download passed.')
}finally{
 await b.close()
 server?.close()
}
