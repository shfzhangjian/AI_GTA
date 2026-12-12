// Verify all in-game speech clips, keyboard preview, translated captions and settings.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {cities} from '../src/cities.js'
import {dialects,voiceTypes} from '../src/dialect.js'
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1366,height:768}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.addInitScript(()=>{
  const play=HTMLMediaElement.prototype.play
  window.spoken=[]
  HTMLMediaElement.prototype.play=function(){
   const result=play.call(this)
   result.then(()=>window.spoken.push(this.duration),()=>window.spoken.push(-1))
   return result
  }
 })
 await p.goto(pathToFileURL('index.html').href)
 await p.waitForSelector('#atlas:visible')
 await p.mouse.move(0,0)
 let count=0
 for(const [index,city] of cities.entries()){
  if(index)await p.keyboard.press('ArrowRight')
  assert.equal(await p.locator('.current').getAttribute('data-city'),city.id)
  assert((await p.locator('#listen').textContent()).includes(voiceTypes[city.id]))
  for(const j of [0,3,4,1,2]){
   await p.keyboard.press('v')
   await p.waitForFunction(n=>window.spoken.length>=n,++count)
   const text=await p.locator('#brief').textContent()
   for(const part of dialects[city.id][j])assert(text.includes(part))
  }
 }
 const durations=await p.evaluate(()=>window.spoken)
 assert(durations.every(s=>s>0&&s<4))
 console.log('PASS',count,'voiced previews with translated text')
 await p.click('[data-city=gz]');await p.click('#localVoice')
 await p.waitForFunction(()=>window.spoken.length===51)
 assert((await p.locator('#voiceTip').innerText()).includes(dialects.gz[0][0]))
 await p.keyboard.press('m')
 await p.click('#start')
 await p.waitForSelector('#subtitle:visible')
 assert((await p.locator('#subtitle').innerText()).includes(dialects.gz[0][1]))
 assert.equal(await p.evaluate(()=>window.spoken.length),51)
 await p.keyboard.press('Escape');await p.click('#dialect')
 await p.reload()
 await p.waitForSelector('#atlas:visible')
 assert.equal(await p.locator('.current').getAttribute('data-city'),'gz')
 await p.click('#leave');await p.click('#help')
 assert.equal(await p.locator('#dialect').textContent(),'乡音关')
 assert.equal(await p.locator('#mutebtn').textContent(),'声音关')
 assert.deepEqual(errors,[])
 console.log('PASS garage preview, muted subtitles, stored city and settings, offline playback')
}finally{await b.close()}
