import {chromium} from 'playwright'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import {tmpdir} from 'node:os'

const launchOptions=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}
const browser=await chromium.launch({headless:true,...launchOptions,args:['--enable-unsafe-swiftshader']})
const file=pathToFileURL(path.resolve('index.html')).href,errors=[]
const shot=(page,name)=>page.screenshot({path:path.join(tmpdir(),'neon-'+name+'.png')})
async function open(mobile=false,simulation=false){
  const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile})
  page.on('pageerror',e=>errors.push(String(e.stack)))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1500))})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('External URL '+r.url())})
  if(simulation){
    const layout=readFileSync('index.html','utf8').split('<script>')[0]
    await page.setContent(layout+'</body></html>')
  }else await page.goto(file)
  return page
}
try {
  const page=await open()
  const click=act=>page.locator('[data-act="'+act+'"]:visible').first().click()
  await page.waitForTimeout(240);await shot(page,'menu')
  await click('guide')
  await page.waitForTimeout(230);await shot(page,'guide')
  await page.keyboard.press('Escape')
  await click('settings');await page.fill('#volume','53')
  await page.locator('[data-opt=quality][data-level="2"]').click()
  await page.waitForTimeout(215);await shot(page,'settings')
  await click('back')
  await click('sound');assert.equal(await page.getAttribute('#sound','aria-label'),'开启声音')
  await click('sound')
  await click('start');await page.waitForSelector('#playUi',{timeout:12000})
  await page.waitForTimeout(260);await shot(page,'combat')
  await page.mouse.down({button:'right'})
  await page.mouse.down({button:'left'});await page.waitForTimeout(500)
  await page.mouse.up({button:'left'});await page.mouse.up({button:'right'})
  await page.waitForTimeout(360);await shot(page,'chord')
  await page.keyboard.down('w');await page.keyboard.press('Space');await page.waitForTimeout(245)
  await page.keyboard.press('Space');await page.keyboard.press('Shift')
  await page.waitForTimeout(180);await page.keyboard.press('Space');await page.keyboard.up('w')
  await page.waitForTimeout(250);await page.keyboard.press('p')
  await page.waitForSelector('[data-act=resume]')
  await page.waitForTimeout(220);await shot(page,'pause')
  await click('guide');await click('back');await click('resume')
  await page.waitForTimeout(300)
  await page.keyboard.press('p');await click('restart')
  await page.waitForSelector('#playUi');await page.waitForTimeout(280)
  await page.keyboard.press('p');await click('home')
  assert.equal(await page.isVisible('#title'),true)
  await page.reload();await click('settings')
  assert.equal(await page.inputValue('#volume'),'53')
  await page.close()
  console.log('Desktop menu, settings retention, start, input, pause, resume and replay passed.')
  const phone=await open(true)
  await phone.tap('#start');await phone.waitForSelector('#playUi')
  await phone.tap('[data-touch=jump]');await phone.waitForTimeout(250)
  await phone.tap('[data-touch=jump]');await phone.waitForTimeout(220)
  await phone.tap('[data-touch=shoot]');await phone.tap('[data-touch=dash]')
  await phone.waitForTimeout(300);await shot(phone,'touch')
  await phone.tap('#pause');await phone.waitForTimeout(240)
  await phone.tap('[data-act=guide]:visible');await phone.waitForTimeout(250);await shot(phone,'touch-guide')
  await phone.tap('.close:visible')
  await phone.tap('[data-act=resume]');await phone.waitForTimeout(100)
  await phone.setViewportSize({width:390,height:844});await phone.waitForTimeout(300)
  await shot(phone,'portrait')
  await phone.close()
  console.log('Touch controls and resize passed.')
  // Exercise the actual simulation with a deterministic input driver. Nothing is
  // injected into the standalone game. Load the same source modules on a test page.
  const sim=await open(false,true)
  // An HTML response can expose the menu before its inline script arrives.
  assert.equal(await sim.isVisible('#load'),true)
  assert.equal(await sim.isVisible('#start'),false)
  assert.equal(await sim.isVisible('#utility'),false)
  await sim.evaluate(()=>{
    // Yield between simulated frames so the GPU can present the captured views.
    window.present=()=>new Promise(done=>requestAnimationFrame(()=>done()))
    document.querySelector('#scene').addEventListener('webglcontextlost',()=>console.error('Simulation lost the WebGL context'))
    document.querySelector('#load').hidden=true
    document.querySelector('#title').hidden=true
    document.querySelector('#utility').hidden=true
    for(const id of ['scene','hud'])document.querySelector('#'+id).style.visibility='visible'
  })
  const {outputFiles:[bundle]}=await build({stdin:{
    contents:`import {createGame} from './src/game.js'
      let seed=95
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      const input={axis:{x:0,y:0},down:()=>false,once:k=>buttons.delete(k)}
      const buttons=window.buttons=new Set()
      const config={sensitivity:100,shake:true,quality:2}
      const g=window.g=createGame(document.querySelector("#scene"),document.querySelector("#hud"),input,config,{setMusic(){},fx(){}},s=>window.ended=s.over)
      g.reset()`,resolveDir:process.cwd(),loader:'js'},bundle:true,write:false,format:'iife'})
  await sim.addScriptTag({content:bundle.text})
  await shot(sim,'initial')
  const move=await sim.evaluate(async()=>{
    const s=g.state,a=s.player,i=s.input
    const tick=async(n)=>{for(let j=0;j<n;j++){g.frame(.04);if(j%3===0)await present()}}
    buttons.add('jump');await tick(6)
    buttons.add('jump');await tick(7)
    const peak=a.p.y
    buttons.add('jump');await tick(6)
    const slam=a.grounded&&a.slamTime>0
    i.axis.x=1;i.axis.y=1;await tick(9);buttons.add('dash');await tick(6);await tick(9)
    const dash=a.p.length(),breaks=s.breaks
    i.axis.x=i.axis.y=0;i.fire=true;await tick(6);i.fire=false
    const used=36-a.ammo
    buttons.add('reload');await tick(24)
    return {peak,slam,dash,breaks,used,ammo:a.ammo}
  })
  console.log('Movement and destruction',move)
  assert(move.slam&&move.peak>3&&move.used>0&&move.ammo===36&&move.breaks>0)
  const fail=await sim.evaluate(async()=>{
    g.reset()
    for(let j=0;j<1050&&!window.ended;j++){g.frame(.055);if(j%3===0)await present()}
    return [window.ended,g.state.elapsed,g.state.player.hp]
  })
  console.log('Idle run',fail);assert.equal(fail[0],'lost')
  await sim.evaluate(()=>{window.ended=null;g.reset()})
  let result={}
  for(let batch=0;batch<40;batch++){
    result=await sim.evaluate(async()=>{
      const s=g.state,a=s.player,i=s.input
      let j=0
      while(!window.ended&&j++<35){
        const e=s.enemies.find(e=>e.active&&e.hp&&(!e.boss||s.stage===2))
        if(e&&!s.over){
          const x=e.eye.x-a.p.x,z=a.p.z-e.eye.z
          const r=Math.hypot(x,z)
          const angle=Math.atan2(x,z)-Math.asin(Math.min(.98,.84/r))
          const pitch=Math.atan2(e.eye.y-a.p.y-2.1,r)
          g.look((angle-a.yaw)/.00235,(a.pitch-pitch)/.00235)
          i.fire=true
          if(s.stage===2&&a.power>=100)buttons.add('power')
          if(s.stage===2){
            i.axis.x=a.p.x>8? -1:a.p.x< -8?1:i.axis.x||1
            if(s.noticeTime>1.2&&s.notice.includes('离开红区')&&a.energy>1.7)buttons.add('dash')
            if(s.noticeTime<.55&&s.noticeTime>.45&&s.notice.includes('跳跃')&&a.grounded)buttons.add('jump')
          }
        }
        g.frame(.05);if(j%2===1)await present()
      }
      return {time:s.elapsed,kills:s.kills,score:s.score,hp:a.hp,stage:s.stage,boss:s.boss.hp,phase:s.boss.phase,shots:s.shots,hits:s.hits,ended:window.ended}
    })
    if(batch===3||batch===6){
      await sim.evaluate(async()=>{await present();g.draw();await present()})
      const png=await shot(sim,'boss'+batch)
      assert(png.length>50000,'Empty combat capture')
    }
    if(result.ended)break
  }
  console.log('Combat run',result)
  assert.equal(result.ended,'win')
  assert.equal(result.phase,2)
  assert(result.score>5000&&result.hits<=result.shots)
  const reset=await sim.evaluate(()=>{g.reset();const s=g.state;return [s.player.hp,s.kills,s.breaks,s.stage,s.score,s.crates.every(b=>b.root.visible&&b.hp===b.max)]})
  assert.deepEqual(reset,[100,0,0,1,0,true])
  assert.deepEqual(errors,[])
  console.log('Defeat, victory, rage phase and fresh reset passed. No page errors or network requests.')
}finally{
  if(errors.length)console.log('Errors:',errors)
  await browser.close()
}
