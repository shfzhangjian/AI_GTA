import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
mkdirSync('shots/tour',{recursive:true})
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try {
 const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL('index.html').href)
 await p.waitForSelector('#atlas:visible')
 const shot=async name=>{await p.waitForTimeout(180);await p.screenshot({path:'shots/tour/touch-'+name+'.jpg',quality:93})}
 await p.tap('[data-city=sy]')
 await p.tap('#localVoice')
 await shot('garage')
 await p.tap('#help')
 assert.equal(await p.locator('#auto').innerText(),'自动油门')
 await p.tap('#auto')
 await p.tap('#buttons button:last-child')
 await p.waitForSelector('body[data-mode="race"]')
 await shot('portrait')
 await p.setViewportSize({width:844,height:390})
 const c=await p.context().newCDPSession(p)
 const target=async selector=>p.locator(selector).evaluate(node=>{
  const r=node.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}
 })
 const gas=await target('#gas'),left=await target('[data-key=KeyA]')
 const dispatch=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
 await dispatch('touchStart',[{id:1,...gas},{id:2,...left}])
 await p.waitForFunction(()=>+document.getElementById('speed').textContent>20)
 assert.equal(await p.locator('#touch button.down').count(),2)
 await shot('race')
 await dispatch('touchEnd',[])
 await p.tap('#pause')
 await p.tap('#auto')
 await p.tap('#buttons button:last-child')
 assert.equal(await p.isVisible('#gas'),false)
 await p.waitForFunction(()=>+document.getElementById('speed').textContent>42)
 await p.tap('#pause')
 await p.tap('#buttons button:first-child')
 await p.tap('#maps')
 await shot('atlas')
 assert.deepEqual(errors,[])
 console.log('PASS touch, manual and automatic throttle, simultaneous steering, pause and return')
}finally{await b.close()}
