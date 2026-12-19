import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const recording=process.argv.includes('--record')
const prefix='/AI_GTA/vector-rush/'
const server=createServer(async(req,res)=>{
 const name=req.url.slice(prefix.length)||'index.html'
 try{
  if(!req.url.startsWith(prefix)||!(/^(index\.html|public\/[\w.-]+)$/.test(name)))throw Error()
  const data=await readFile(name)
  const type={js:'text/javascript',css:'text/css',html:'text/html',png:'image/png',woff2:'font/woff2'}[name.split('.').pop()]
  res.writeHead(200,{'content-type':type||'application/octet-stream'});res.end(data)
 }catch{res.writeHead(404);res.end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('response',res=>{if(!res.ok())errors.push(res.url())})
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,180))})
 if(recording){
  await mkdir('frames',{recursive:true})
  await page.addInitScript(()=>{
   const callbacks=[]
   let now=0
   window.requestAnimationFrame=fn=>callbacks.push(fn)
   window.advance=ms=>{if(!now)now=performance.now();now+=ms;for(const fn of callbacks.splice(0))fn(now)}
  })
 }
 await page.goto(process.env.VR_URL||'http://127.0.0.1:'+server.address().port+prefix,{waitUntil:'networkidle'})
 console.log('Game loaded',await page.title(),errors)
 await page.evaluate(()=>document.getElementById('online').click())
 assert((await page.locator('#content a').getAttribute('href')).endsWith('VectorRush-Windows.zip'))
 await page.evaluate(()=>document.getElementById('trialSolo').click())
 if(recording){
  for(let j=0;j<13;j++)await page.evaluate(()=>window.advance(250))
  for(let i=0;i<288;i++){
   if([49,198].includes(i))await page.keyboard.down('Space')
   if([79,234].includes(i))await page.keyboard.up('Space')
   if(i===51)await page.keyboard.press('e')
   if([119,172,211,260].includes(i))await page.keyboard.press('c')
   await page.evaluate(()=>window.advance(1000/24))
   const data=await page.screenshot({type:'jpeg',quality:93,timeout:20000})
   await writeFile('frames/'+String(i).padStart(3,'0')+'.jpg',data)
   if(i%48===0)console.log(i,await page.textContent('#time'))
  }
 }else{
  await page.waitForSelector('#skill:enabled',{timeout:30000})
  await page.keyboard.press('e')
  await page.waitForFunction(()=>document.getElementById('skill').textContent.includes('生效中'))
  assert(await page.isVisible('#gl'))
  for(let i=0;i<3;i++)await page.keyboard.press('c')
  assert(await page.isVisible('#top'))
  console.log('Skill and view switches OK',await page.textContent('#time'))
 }
 assert.deepEqual(errors,[])
}finally{await b.close();server.close()}
