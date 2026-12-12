import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import {extname} from 'node:path'
mkdirSync('captures',{recursive:true})
const server=createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost')
 const name=url.pathname.replace(/^\/AI_GTA\//,'').replace(/\/$/,'/index.html')||'index.html'
 if(name!=='index.html'&&!/^sunline\/(index\.html|previews\/[a-z]+\.(mp4|jpg))$/.test(name))return res.writeHead(404).end()
 const data=readFileSync('../'+name)
 const type={'.html':'text/html; charset=utf-8','.mp4':'video/mp4','.jpg':'image/jpeg'}[extname(name)]
 res.writeHead(200,{'Content-Type':type,'Content-Length':data.length}).end(data)
})
const live=process.argv.includes('--live')
if(!live){server.listen(0,'127.0.0.1');await once(server,'listening')}
const root=live?'https://shfzhangjian.github.io/AI_GTA/':'http://127.0.0.1:'+server.address().port+'/AI_GTA/'
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader']})
const errors=[]
const hash=b=>createHash('sha256').update(b).digest('hex')
try{
 const p=await browser.newPage({viewport:{width:1440,height:870}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().substring(0,150))})
 p.setDefaultTimeout(35000)
 const res=await p.goto(root+(live?'?sunline='+Date.now():''))
 assert.equal(res.status(),200)
 const count=await p.locator('article.card').count(),pages=Math.ceil(count/9)
 console.log('Catalog',count,pages)
 assert.equal(await p.locator('.page').count(),pages)
 assert.equal(await p.locator('.sunline-actions').count(),1)
 assert.equal(await p.locator('.sunline-actions a').count(),4)
 assert.deepEqual(await p.locator('.card').evaluateAll(n=>n.map(e=>+e.dataset.index)),Array.from({length:count},(_,i)=>i))
 for(const width of [320,390,1440]){
   await p.setViewportSize({width,height:width===1440?870:730})
   const layout=await p.evaluate(()=>{
    const a=document.querySelector('.sunline-actions'),b=document.querySelector('.pagination'),entry=a.closest('article')
    return {pager:b.getBoundingClientRect().left,overflow:a.scrollWidth-a.clientWidth,entry:entry.scrollHeight-entry.clientHeight}
   })
   console.log(width,layout)
   assert.ok(layout.pager>=-.1&&layout.overflow<2&&layout.entry<2)
 }
 const seen=[]
 for(let i=1;i<=pages;i++){
  if(i>1)await p.locator('#next').click()
  const cards=await p.locator('article.card:visible').evaluateAll(n=>n.map(e=>Number(e.dataset.index)))
  assert.equal(cards.length,Math.min(9,count-9*(i-1)));seen.push(...cards)
 }
 assert.equal(new Set(seen).size,count)
 assert.ok(await p.locator('#next').isDisabled())
 await p.locator('[data-page="1"]').click()
 const play=p.locator('.sunline-actions a').first()
 assert.ok(await play.isVisible())
 const [download]=await Promise.all([p.waitForEvent('download'),p.locator('.sunline-actions a[download]').click()])
 assert.equal(download.suggestedFilename(),'落日飞驰.html')
 const off=readFileSync(await download.path())
 const norm=b=>Buffer.from(b.toString('utf8').replaceAll('\r\n','\n'))
 assert.equal(hash(norm(off)),hash(norm(readFileSync('index.html'))))
 console.log('Download',off.length,'bytes verified')
 await play.click()
 await p.waitForFunction(()=>window.sunlineReady===true)
 assert.ok(p.url().includes('/sunline/'))
 await p.keyboard.press('f');await p.keyboard.down('w');await p.waitForTimeout(900);await p.keyboard.up('w')
 assert.equal(await p.locator('#loader').isVisible(),false)
 await p.screenshot({path:'captures/'+(live?'online':'local')+'.jpg',quality:83})
 const v=await p.evaluate(async url=>{
   let m=document.createElement('video');m.muted=true;m.playsInline=true;document.body.appendChild(m);m.src=url
   await m.play()
   return [m.videoWidth,m.videoHeight,Math.round(m.duration)]
 },root+'sunline/previews/gameplay.mp4')
 assert.deepEqual(v,[1280,720,39]);assert.deepEqual(errors,[])
 console.log('PASS',root,'video',v,'webgl launched')
}finally{await browser.close();if(!live)server.close()}
