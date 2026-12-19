const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1344,height:756}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>console.log(e.text().slice(0,245)))
 await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
 await p.waitForSelector('#load',{state:'hidden',timeout:5500})
 const snap=async(name,t=150)=>{await p.waitForTimeout(t);await p.screenshot({path:name+'.png'})}
 await snap('pov')
 assert.equal(await p.getAttribute('#first','aria-pressed'),'true')
 await p.mouse.move(672,300);await p.mouse.down()
 for(const [x,y,type] of [[672,300,'守塔怪'],[582,597,'守塔怪'],[756,590,'炸药箱'],[228,172,'空白处']]){
  await p.mouse.move(x,y,{steps:3})
  await p.waitForFunction(text=>document.querySelector('#hint').innerText.includes(text),type,{timeout:2500})
  const r=await p.locator('#sight').boundingBox()
  assert(Math.hypot(r.x+r.width/2-x,r.y+r.height/2-y)<1)
 }
 await p.mouse.up();await p.waitForTimeout(120)
 assert.equal(await p.innerText('#ammo'),'× 3')
 await p.mouse.move(672,440);await p.mouse.down();await p.mouse.move(756,590,{steps:7})
 await snap('draw',920)
 assert.equal(await p.getAttribute('#sight','class'),'lock')
 await p.mouse.up();await snap('flying',450);await snap('strike',290)
 await p.waitForFunction(()=>document.getElementById('score').innerText!=='00000')
 console.log('TNT result',await p.innerText('main'))
 await p.waitForTimeout(4400)
 if(await p.isHidden('#veil')){
  await snap('second')
 }
 await p.waitForSelector('#veil:not([hidden])',{timeout:12000})
 assert.equal(await p.innerText('h1'),'闯关成功！')
 console.log(await p.innerText('main'))
 await p.keyboard.press('r');await p.setViewportSize({width:390,height:844});await snap('portrait')
 await p.setViewportSize({width:852,height:393});await p.click('#level');await p.click('[data-i="4"]');await snap('l5')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
