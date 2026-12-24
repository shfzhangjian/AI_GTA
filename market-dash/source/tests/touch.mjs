// Isolate the live game HUD so multi-touch paths can run without a GPU or server.
import {chromium} from 'playwright'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {outputFiles}=await build({
 bundle:true,write:false,format:'iife',
 plugins:[{name:'hud',setup(ctx){
  ctx.onLoad({filter:/\/game\.js$/},({path})=>({contents:readFileSync(path,'utf8')+'\nexport {updateHUD as paint}'}))
 }}],
 stdin:{resolveDir:process.cwd(),contents:`
 import {paint} from './src/game.js'
 import {mountTouch} from './src/touch.js'
 import {makeRun,fresh} from './src/sim.js'
 const hud=document.querySelector('#hud'),view=hud.querySelector('.view')
 window.calls=[]
 window.create=(job='shopper')=>{
  window.pad?.dispose()
  const run=makeRun(fresh(),Array(4).fill({job,cart:'classic',nav:true}))
  const p=run.players[3],target=run.levels[0].find(o=>o.s?.sale)
  Object.assign(p,{x:target.x,z:target.z,goal:target,bag:[{id:'cola',paid:2}]})
  window.pad=mountTouch(hud,p,a=>calls.push(a))
  window.setState=state=>{Object.assign(p,state);paint(run,p,view)}
  window.prices=()=>setState({adjust:{value:9.8,menu:0,other:0,o:target}})
  setState({until:2,msg:'欢迎光临'})
 }
 create()
 `}
})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 p.setDefaultTimeout(3000)
 p.on('pageerror',err=>{throw err})
 await p.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>${readFileSync('style.css')}${readFileSync('touch.css')}</style>
 <main id="ui"><div id="hud" class="single lan"><div class="view" style="--ink:#ce48a0">
 <div class="hTop"></div><div class="hOrder"></div><div class="hBag"></div><div class="hPrompt"></div><div class="hNav"></div>
 <div class="mini"><canvas width="208" height="208"></canvas></div><div class="keyhelp">KEY</div>
 </div><button class="round">Ⅱ</button><div id="overlay"></div></div></main>`)
 await p.addScriptTag({content:outputFiles[0].text})
 const cdp=await p.context().newCDPSession(p)
 const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 const input=()=>p.evaluate(()=>pad.input())
 const hit=async selector=>{
  const btn=p.locator(selector).first(),r=await btn.boundingBox()
  assert.ok(r&&r.width>0&&r.height>0,selector)
  const x=r.x+r.width/2,y=r.y+r.height/2
  assert.ok(await btn.evaluate((el,{x,y})=>el.contains(document.elementFromPoint(x,y)),{x,y}),selector+' covered at '+x+','+y)
  return {x,y}
 }
 for(const [width,height] of [[390,844],[844,390],[320,568],[568,320],[1024,768]]){
  console.log('Viewport',width,height)
  await p.setViewportSize({width,height})
  await p.evaluate(()=>create())
  if(process.env.CHECK_TOUCH)await p.screenshot({path:'/tmp/touch-'+width+'.png'})
  for(const sel of ['.take','.way','.hNav button','.touch-undo','.lastStep','.need','.tiny','.round'])await hit(sel)
  const stick={...await hit('.touch-stick'),id:1},dash={...await hit('.touch-dash'),id:2}
  await touch('touchStart',stick)
  stick.y-=85
  await touch('touchMove',stick)
  await touch('touchStart',stick,dash)
  assert.deepEqual(await input(),{x:0,z:-1,dash:true})
  await touch('touchEnd')
  assert.deepEqual(await input(),{x:0,z:0,dash:false})
  await p.locator('.touch-undo').tap()
  await touch('touchStart',dash)
  assert.equal((await input()).dash,true)
  await p.evaluate(()=>setState({choice:1}))
  assert.deepEqual(await input(),{x:0,z:0,dash:false})
  await touch('touchEnd')
  await hit('.elevator .active')
  assert.equal(await p.locator('.touch-stick').isVisible(),false)
  await p.evaluate(()=>setState({choice:null,audit:{cursor:0,k:0,delay:0,extra:3}}))
  await hit('.billRows button')
  await p.evaluate(()=>create('cashier'))
  for(const sel of ['.job-calls .take','.job-calls .take:last-child','.job-calls .way','.desklist button'])await hit(sel)
  await p.evaluate(()=>create('stock'))
  await hit('.touch-stick')
  await hit('.take')
  await p.evaluate(()=>prices())
  for(const sel of ['.repricer .sub','.repricer .active','.repricer .flex button'])await hit(sel)
 }
 assert.deepEqual(await p.evaluate(()=>calls),Array(5).fill('undo'))
 await p.evaluate(()=>pad.dispose())
 assert.equal(await p.locator('.touch-pad').count(),0)
 // Mouse-only desktops retain the original HUD until the window narrows.
 const desktop=await browser.newPage({viewport:{width:1280,height:800}})
 await desktop.setContent(await p.evaluate(()=>{const main=document.querySelector('#ui');return document.querySelector('style').outerHTML+main.outerHTML}))
 await desktop.addScriptTag({content:outputFiles[0].text})
 const joystick=desktop.locator('.touch-stick')
 assert.equal(await joystick.isVisible(),false)
 await desktop.setViewportSize({width:820,height:500})
 await joystick.waitFor({state:'visible',timeout:3000})
 await desktop.locator('.touch-dash').hover()
 await desktop.mouse.down()
 assert.equal(await desktop.evaluate(()=>pad.input().dash),true)
 await desktop.setViewportSize({width:1280,height:800})
 await joystick.waitFor({state:'hidden'})
 assert.equal(await desktop.evaluate(()=>pad.input().dash),false)
 console.log('HUD controls passed')
}finally{await browser.close()}
