// node tests/command-view.mjs
// Bundle in memory. The only probe exposes the normal Game for reading;
// no fake camera, input handlers, game ticks or commands.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {PNG} from 'pngjs'

const cwd=fileURLToPath(new URL('../',import.meta.url))
const src=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8')
const main=src('main.js').replace('new Game()', 'window.__game = new Game()')
assert.notEqual(main,src('main.js'),'Game bootstrap changed')
const bundle=await build({
  absWorkingDir:cwd,stdin:{contents:main,resolveDir:cwd+'src',sourcefile:'main.js'},
  format:'iife',bundle:true,write:false,minify:true,
  define:{AUDIO_FILES:'{}',MAP_COVERS:'[]'}
})
const html=src('index.html')
  .replace('/* style */',()=>['style','ai','audience'].map(s=>src(s+'.css')).join('\n'))
  .replace('/* script */',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
const url='https://vanguard.test/?map='
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader']})
const near=(a,b,label,epsilon=1e-5)=>assert.ok(Math.abs(a-b)<epsilon,label+' ('+a+' vs '+b+')')

async function exercise(touch){
  const label=touch?'touch':'desktop'
  const page=await browser.newPage({
    viewport:touch?{width:844,height:390}:{width:1366,height:820},
    hasTouch:touch,isMobile:touch,deviceScaleFactor:1
  })
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(18000)
  await page.route('**/*',route=>route.request().url().startsWith(url)?
    route.fulfill({contentType:'text/html; charset=utf-8',body:html}):route.abort())
  const press=selector=>touch?page.locator(selector).tap():page.locator(selector).click()
  const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  const view=async()=>{
    await settle()
    return page.evaluate(()=>{
      const a=window.__game,w=a.world,{x,z,zoom,fps}=w.view
      const point=u=>w.screen(u.x,u.z,(u.y||0)+.65*w.units.get(u.id).root.scale.y)
      const mobile=a.own.filter(u=>['tank','scout','beam','infantry','medic','engineer','missile'].includes(u.kind))
      const visible=mobile.filter(u=>{
        const p=point(u)
        return w.units.get(u.id).root.visible&&p.x>=0&&p.y>=0&&p.x<w.w&&p.y<w.h
      })
      const usable=visible.filter(u=>{
        const p=point(u)
        return document.elementFromPoint(p.x,p.y)===w.canvas
      })
      const base=point(a.base)
      const scale=kind=>w.units.get(mobile.find(u=>u.kind===kind).id).root.scale.toArray()
      return {x,z,zoom,fps,classic:w.classic,ortho:w.cam===w.ortho,perspective:w.cam===w.fpCam,
        cinema:a.cinema,closeup:w.closeup?.id,kind:a.chosen[0]?.kind,
        angle:w.ortho.rotation.x,width:w.width,visible:visible.length,usable:usable.length,
        hq:base.x>=0&&base.y>=0&&base.x<w.w&&base.y<w.h&&w.units.get(a.base.id).root.visible,
        ids:a.ids.slice(),infantry:scale('infantry'),tank:scale('tank'),
        units:mobile.map(u=>[u.id,u.x,u.z]),pressed:document.querySelector('#command-view')?.getAttribute('aria-pressed')}
    })
  }
  const session=touch?await page.context().newCDPSession(page):null
  const gesture=(type,...points)=>session.send('Input.dispatchTouchEvent',{
    type,touchPoints:points.map(([x,y],id)=>({id:id+1,x,y}))
  })
  const toggle=async(keyboard=false)=>{
    if(keyboard)await page.keyboard.press('KeyZ')
    else await press('#command-view')
    const v=await view()
    assert.equal(v.pressed,String(v.classic),'button state matches camera mode')
    return v
  }
  const open=async id=>{
    await page.goto(url+id)
    await page.locator('#hud').waitFor({state:'visible'})
    await settle()
  }
  await open(0)
  const initial=await view()
  assert.equal(initial.classic,true,label+' starts in classic view')
  assert.equal(initial.pressed,'true')
  assert.ok(initial.ortho&&initial.hq&&initial.visible>=12,label+' must frame the HQ and army')
  near(initial.angle,-.693,'command camera retains its pitch')
  for(const kind of ['infantry','tank']){
    const [x,y,z]=initial[kind]
    assert.ok(x>1,kind+' readable scale in classic view')
    near(x,y,kind+' vertical proportions')
    near(x,z,kind+' horizontal proportions')
  }
  if(touch){
    const rotate=async(width,height)=>{
      await page.setViewportSize({width,height})
      await page.waitForFunction(w=>window.__game.world.w===w,width)
      return view()
    }
    const portrait=await rotate(390,844)
    assert.ok(portrait.hq&&portrait.visible===initial.visible,'turning upright must keep the full army visible')
    const landscape=await rotate(844,390)
    near(landscape.zoom,initial.zoom,'rotate back to the initial landscape framing')
    assert.deepEqual(landscape.ids,initial.ids,'rotation preserves selection')
  }
  const frame=PNG.sync.read(await page.screenshot())
  const colors=new Set()
  for(let y=Math.floor(frame.height*.31);y<frame.height*.64;y+=4)
    for(let x=Math.floor(frame.width*.26);x<frame.width*.75;x+=4)
      colors.add(frame.data.readUInt32LE(4*(y*frame.width+x)))
  assert.ok(colors.size>100,'nonempty battlefield rendered')
  const natural=await toggle()
  assert.equal(natural.classic,false)
  assert.ok(initial.width>natural.width*1.2,label+' must show significantly more ground')
  near(natural.zoom,.217,'map 0 original camera zoom')
  assert.deepEqual(natural.tank,[1,1,1])
  assert.deepEqual(natural.infantry,[1,1,1])
  assert.deepEqual(initial.units,natural.units,'scale changes must not move units')
  if(!touch){
    await page.reload()
    await page.locator('#hud').waitFor({state:'visible'})
    const loaded=await view()
    assert.equal(loaded.classic,false,'camera preference survives reload')
    assert.equal(loaded.pressed,'false')
    near(loaded.zoom,natural.zoom,'reload original camera zoom')
  }
  const classic=await toggle(!touch)
  assert.equal(classic.classic,true)
  assert.deepEqual(classic.units,initial.units)
  near(classic.zoom,initial.zoom,'toggle restores classic framing')
  // On short touch screens the HUD zoom controls are hidden. Pinch in both directions.
  const {width,height}=page.viewportSize()
  const cx=width/2,cy=height/2
  const pinch=async(first,...steps)=>{
    const pair=d=>[[cx-d,cy],[cx+d,cy]]
    await gesture('touchStart',...pair(first))
    for(const d of steps)await gesture('touchMove',...pair(d))
    await gesture('touchEnd')
  }
  if(touch)await pinch(45,54,63,72)
  else{
    await page.mouse.move(cx,cy)
    await page.mouse.wheel(0,-120)
  }
  await page.waitForFunction(z=>window.__game.world.view.zoom>z*1.15,classic.zoom)
  const zoomed=await view()
  assert.ok(zoomed.width<classic.width)
  assert.ok(zoomed.infantry[0]<=classic.infantry[0]+.001,'zooming closer must not inflate infantry further')
  if(touch)await pinch(72,63,54,45)
  else await press('#maptools [data-action=out]')
  const back=await view()
  assert.ok(back.width>zoomed.width)
  // Click on a real visible tank at its projected turret, not a fixed screen coordinate.
  const tank=await page.evaluate(()=>{
    const a=window.__game,w=a.world
    for(const u of a.own.filter(u=>u.kind==='tank')){
      const root=w.units.get(u.id).root
      const {x,y}=w.screen(u.x,u.z,root.position.y+root.scale.y)
      if(document.elementFromPoint(x,y)===w.canvas)return {x,y,id:u.id}
    }
  })
  assert.ok(tank,label+' needs an accessible tank')
  if(touch)await page.touchscreen.tap(tank.x,tank.y)
  else await page.mouse.click(tank.x,tank.y)
  assert.deepEqual((await view()).ids,[tank.id],label+' picked correct tank')
  // Start on bare canvas. Avoid hardcoding pixel positions that assume a particular DPI or HUD.
  const [from,to]=await page.evaluate(()=>{
    const w=window.__game.world
    const corner=(xs,ys)=>{
      for(const fy of ys)for(const fx of xs){
        const x=Math.round(w.w*fx),y=Math.round(w.h*fy)
        if(document.elementFromPoint(x,y)===w.canvas)return [x,y]
      }
      throw Error('No unobstructed corner for drag selection')
    }
    return [corner([.17,.23,.28,.34],[.28,.32,.36]),corner([.84,.78,.7,.62],[.75,.7,.65,.60])]
  })
  if(touch){
    await gesture('touchStart',from)
    await page.waitForFunction(()=>window.__game.box!=null)
    await gesture('touchMove',to)
  }else{
    await page.mouse.move(...from)
    await page.mouse.down()
    await page.mouse.move(...to,{steps:5})
  }
  await page.waitForFunction(()=>Math.abs(window.__game.box?.dx)>100)
  if(touch)await gesture('touchEnd')
  else await page.mouse.up()
  const selected=await view()
  assert.ok(selected.ids.length>=5,label+' box selected '+selected.ids.length+' units')
  assert.match(await page.locator('#unitname').innerText(),/编队/)
  assert.deepEqual((await toggle(!touch)).ids,selected.ids,'selection survives original view')
  assert.deepEqual((await toggle()).ids,selected.ids,'selection survives classic view')
  await press('#selection')
  const framed=await view()
  assert.deepEqual(framed.ids,selected.ids)
  const outside=await page.evaluate(()=>{
    const a=window.__game,w=a.world
    return a.chosen.filter(u=>{
      const {x,y}=w.screen(u.x,u.z,u.y||0)
      return x<0||y<0||x>w.w||y>w.h
    }).map(u=>u.id)
  })
  assert.deepEqual(outside,[],'focus frames the full selection')
  const destination=await page.evaluate(()=>{
    const a=window.__game,w=a.world
    for(const fy of [.39,.46,.52,.6,.31])for(const fx of [.79,.72,.68,.28,.35,.63]){
      const x=Math.round(w.w*fx),y=Math.round(w.h*fy)
      if(document.elementFromPoint(x,y)===w.canvas&&!w.pick(x,y,10))return [x,y]
    }
    throw Error('No visible empty ground to issue move')
  })
  if(touch)await page.touchscreen.tap(...destination)
  else await page.mouse.click(...destination,{button:'right'})
  await page.waitForFunction(prior=>{
    const a=window.__game
    return prior.filter(([id,x,z])=>{
      const u=a.chosen.find(e=>e.id===id)
      return u?.order==='move'&&u.moving&&Math.hypot(u.x-x,u.z-z)>.12
    }).length>=2
  },selected.units)
  const before=await view()
  if(touch)await press('#orders [data-action=fps]')
  else await page.keyboard.press('KeyF')
  await page.locator('#return').waitFor({state:'visible'})
  const fps=await view()
  assert.ok(fps.perspective&&selected.ids.includes(fps.fps),'control a selected unit')
  assert.deepEqual(fps.tank,[1,1,1],'full-size tank in first person')
  assert.deepEqual(fps.infantry,[1,1,1],'full-size infantry in first person')
  if(touch)await press('#return')
  else await page.keyboard.press('KeyF')
  await page.locator('#return').waitFor({state:'hidden'})
  const restored=await view()
  assert.ok(restored.ortho&&!restored.fps&&restored.classic)
  near(restored.zoom,before.zoom,'return to original command zoom')
  near(restored.x,before.x,'restore horizontal framing',.01)
  near(restored.z,before.z,'restore vertical framing',.01)
  near(restored.infantry[0],before.infantry[0],'restore visible troop scale',.01)
  assert.deepEqual(restored.ids,[fps.fps])
  // Most attackers used to be hidden beneath the production and command bars.
  await open(3)
  const raiders=()=>page.evaluate(()=>{
    const a=window.__game,w=a.world
    return a.state.entities.filter(e=>{
      if(e.team===a.team||!w.units.get(e.id).root.visible)return false
      const {x,y}=w.screen(e.x,e.z,e.y||0)
      return document.elementFromPoint(x,y)===w.canvas
    }).length
  })
  const raid=await raiders()
  await toggle()
  const cropped=await raiders()
  assert.ok(raid>=10&&raid>cropped,label+' ambush should show more attackers '+raid+' vs '+cropped)
  await toggle()
  console.log(label,'ambush enemies',raid,'original',cropped)
  // The naval map used to open on one carrier with a parked aircraft. Count
  // usable friendly and hostile vessels, excluding anything behind the HUD.
  if(touch)await page.setViewportSize({width:390,height:844})
  await open(7)
  const ships=()=>page.evaluate(()=>{
    const a=window.__game,w=a.world,counts=[0,0]
    for(const {e,root} of w.units.values()){
      if(!root.visible||!e.naval)continue
      const {x,y}=w.screen(e.x,e.z,e.y||0)
      if(document.elementFromPoint(x,y)===w.canvas)counts[e.team]++
    }
    return counts
  })
  const fleet=await ships()
  assert.ok(fleet.every(n=>n>=3),label+' should show both fleets '+fleet)
  await press('#command-view')
  await settle()
  const originalFleet=await ships()
  assert.equal(originalFleet[1],0,'old camera shows no enemy ships')
  await press('#command-view')
  const overview=await view()
  assert.equal(overview.kind,'carrier')
  if(touch)await press('#ship-orders [data-action=closeup]')
  else await page.keyboard.press('KeyC')
  const close=await view()
  assert.ok(close.cinema&&close.ortho&&!close.fps)
  assert.equal(close.closeup,overview.ids[0],'close-up follows selected carrier')
  assert.ok(touch?close.width>300&&close.width<overview.width:close.width>=480&&close.width<=700,
    label+' close-up width '+close.width)
  if(touch)await page.touchscreen.tap(195,422)
  else await page.keyboard.press('KeyC')
  const overviewAgain=await view()
  assert.ok(!overviewAgain.cinema&&!overviewAgain.closeup)
  assert.deepEqual(overviewAgain.ids,overview.ids,'exit close-up without losing selection')
  for(const k of ['x','z','zoom'])near(overviewAgain[k],overview[k],'restore command camera '+k)
  console.log(label,'carrier tracking and return passed, close-up width',close.width)
  await press('#front-view')
  await settle()
  assert.ok((await ships()).every(n=>n>0),'battle view with the default carrier selection shows both forces')
  await open(7)
  const ship=await page.evaluate(()=>{
    const a=window.__game,w=a.world
    const u=a.own.filter(e=>e.kind==='destroyer').sort((a,b)=>Math.abs(a.x)-Math.abs(b.x))[0]
    return {...w.screen(u.x,u.z,u.y||0),id:u.id}
  })
  if(touch)await page.touchscreen.tap(ship.x,ship.y)
  else await page.mouse.click(ship.x,ship.y)
  await settle()
  assert.deepEqual(await page.evaluate(()=>window.__game.ids),[ship.id],'picked the forward destroyer')
  if(touch)await press('#front-view')
  else await page.keyboard.press('KeyG')
  await settle()
  const front=await ships()
  assert.ok(front.every(n=>n>0),label+' front view should show active ships from both sides '+front)
  assert.deepEqual(await page.evaluate(()=>window.__game.ids),[ship.id],'battle view preserves selection')
  if(touch)await page.setViewportSize({width:844,height:390})
  await open(10)
  for(const [jump,name] of [['空中编队','飞机跟拍'],['远程火力','远火跟拍']]){
    await press('#theater')
    await press('[data-jump]:has-text("'+jump+'")')
    await settle()
    const button='#ship-orders [data-action=closeup]'
    assert.match(await page.locator(button).textContent(),new RegExp(name))
    if(touch)await press(button)
    else await page.keyboard.press('KeyC')
    await settle()
    const result=await page.evaluate(async()=>{
      const w=window.__game.world
      const id=w.closeup.id
      const samples=[]
      for(let i=0;i<12;i++){
        await new Promise(done=>requestAnimationFrame(done))
        const u=w.units.get(id)
        if(!u.e.air)break
        const p=u.root.position.clone().project(w.cam)
        samples.push([p.x*w.w/2,p.y*w.h/2])
      }
      return {samples,active:window.__game.cinema}
    })
    assert.ok(result.active)
    if(name==='飞机跟拍'){
      assert.equal(result.samples.length,12)
      for(const [x,y] of result.samples)assert.ok(Math.hypot(x,y)<.01,'tracked aircraft drifted from projected centre')
    }
    if(touch)await page.touchscreen.tap(422,195)
    else await page.keyboard.press('KeyC')
    await settle()
    assert.ok(await page.isVisible(button))
    assert.equal(await page.evaluate(()=>window.__game.world.closeup),null)
  }
  console.log(label,'tracked aircraft and battery, subpixel centre alignment and command return passed')
  assert.deepEqual(errors,[])
  console.log(label,'naval opening',fleet,'original',originalFleet,'front',front)
  console.log(label,'visible',initial.visible,'usable',initial.usable,'original',natural.usable,'box',selected.ids.length,'zoom',initial.zoom,'infantry',initial.infantry[0].toFixed(2),'tank',initial.tank[0].toFixed(2),'move and FPS return passed')
  await page.close()
}

try{
  await exercise(false)
  await exercise(true)
}finally{await browser.close()}
