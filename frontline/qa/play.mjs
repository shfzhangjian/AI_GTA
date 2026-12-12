import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1536,height:864},offline:true})
const errors=[]
page.on('pageerror',e=>{errors.push(e);console.error(e)})
page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,400))})
const snap=async name=>page.screenshot({path:'qa/'+name+'.jpg',quality:94})
try{
 await page.goto(pathToFileURL('Frontline.html').href+'?qa')
 await page.waitForSelector('#deploy:enabled',{timeout:16000})
 await snap('menu')
 await page.click('#deploy')
 await page.waitForFunction(()=>qa.b?.time>.55,null,{timeout:10000})
 const probe=()=>page.evaluate(()=>{const b=qa.b;return {state:qa.state,time:b.time,hp:b.main.hp,trigger:b.triggers,ammo:b.ammo,kills:b.kills,cap:b.cap,third:b.third,life:b.lives,blast:b.explosions,gpu:qa.renderer.info.render,ptr:!!document.pointerLockElement}})
 console.log(await probe())
 await snap('start')
 await page.mouse.down()
 await page.waitForTimeout(670);await page.mouse.up()
 console.log(await probe())
 await page.mouse.down({button:'right'});await page.waitForTimeout(500);await snap('scope')
 await page.mouse.up({button:'right'})
 await page.keyboard.press('v');await page.waitForTimeout(440);await snap('third')
 await page.keyboard.down('w');await page.keyboard.down('Shift')
 await page.waitForTimeout(2000);await page.keyboard.up('Shift');await page.keyboard.up('w')
 await page.keyboard.press('g');await page.keyboard.press('q');await page.waitForTimeout(1450);await snap('advance')
 console.log(await probe())
 await page.keyboard.press('p');await snap('paused')
 for(const id of [1,2]){
  await page.click('#home',{timeout:3000})
  await page.click('[data-map="'+id+'"]');await page.click('[data-view="0"]');await page.click('#deploy')
  await page.waitForFunction(()=>qa.b?.time>1.6,null,{timeout:6500});await snap('play'+id);console.log(await probe())
  await page.keyboard.press('p')
 }
 if(errors.length)process.exitCode=1
}finally{await browser.close()}
