import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-angle=d3d11','--enable-unsafe-swiftshader']})
const errors=[]
try{
 const p=await browser.newPage({viewport:{width:1366,height:768}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const base=process.env.GAME_URL||'http://127.0.0.1:5127/'
 await p.goto(base+'#chosin')
 const wait=async()=>{await p.waitForSelector('#loading[hidden]',{state:'attached'});await p.waitForTimeout(500)}
 await wait()
 assert((await p.textContent('#chapter')).includes('长津湖'))
 console.log('Passed #chosin')
 for(let i of [0,1,2,3,4,5,6]){
   await p.click('#campaign');await p.click('[data-level="'+i+'"]');await p.check('#challenge');await p.click('#begin')
   await wait()
   const name=await p.textContent('#chapter')
   console.log(i,name,await p.textContent('#phase'))
   assert((await p.textContent('#phase')).includes('限时'))
   assert.equal(await p.isVisible('#jam'),i>=5)
   await p.click('#fire');await p.waitForSelector('#film:not([hidden])')
   await p.click('#skip')
   await p.waitForTimeout(250)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
