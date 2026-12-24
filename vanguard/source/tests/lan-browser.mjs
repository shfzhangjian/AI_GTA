// Run after "npm run build". Drive two independent browser sessions through
// the packaged UI. WebSocket listeners observe the state sent to each peer;
// all commands and room operations originate from normal user interactions.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {existsSync} from 'node:fs'
import {networkInterfaces} from 'node:os'
import {setTimeout as delay} from 'node:timers/promises'
import {chromium} from 'playwright'

const cwd=new URL('../dist/',import.meta.url)
assert.ok(existsSync(new URL('server.cjs',cwd))&&existsSync(new URL('index.html',cwd)),
  'Run npm run build first')
const child=spawn(process.execPath,['server.cjs'],{
  cwd,env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']
})
let browser
const errors=[]
const wait=async (label,fn,timeout=24000)=>{
  const deadline=Date.now()+timeout
  while(Date.now()<deadline) {
    const result=await fn()
    if(result)return result
    if(errors.length)throw new Error(errors.join('\n'))
    await delay(45)
  }
  throw new Error('Timed out waiting for '+label)
}
const value=(page,selector)=>page.locator(selector).textContent()
const visible=async (page,selector)=>page.locator(selector).waitFor({state:'visible'})
const menu=id=>'[data-menu="'+id+'"]'

async function player(touch) {
  const page=await browser.newPage({
    viewport:touch?{width:950,height:590}:{width:1180,height:720},
    hasTouch:touch,isMobile:touch,deviceScaleFactor:1
  })
  const label=touch?'guest':'host'
  page.setDefaultTimeout(18000)
  page.on('pageerror',err=>errors.push(label+' '+err.message))
  page.on('console',msg=>{
    if(msg.type()==='error')errors.push(label+' '+msg.text().slice(0,250))
  })
  const wire={page,commands:[],frames:new Map(),starts:[],events:[]}
  page.on('websocket',socket=>{
    if(!socket.url().endsWith('/battle'))return
    socket.on('framesent',({payload})=>{
      const m=JSON.parse(payload)
      if(m.type==='command')wire.commands.push(m.cmd)
    })
    socket.on('framereceived',({payload})=>{
      const m=JSON.parse(payload)
      if(m.type==='error')errors.push(label+' '+m.reason)
      if(m.type==='start'){
        wire.starts.push(m)
        wire.frames.clear()
        wire.events.length=0
      }
      if(m.type==='start'||m.type==='tick'){
        wire.frames.set(m.state.time,m.state)
        if(wire.frames.size>250)wire.frames.delete(wire.frames.keys().next().value)
        wire.latest=m.state
        wire.events.push(...m.state.events)
      }
    })
  })
  wire.press=selector=>touch?page.locator(selector).tap():page.locator(selector).click()
  return wire
}
async function compare(host,guest,condition,label) {
  const common=await wait(label,()=>{
    for(const [time,state] of host.frames){
      const other=guest.frames.get(time)
      if(other && condition(state))return [state,other]
    }
  })
  assert.deepEqual(common[0],common[1],label+' disagrees between peers')
  return common[0]
}
async function verify(host,guest,index,map,races) {
  await wait('both clients in LAN mode',async()=>
    (await value(host.page,'#mode'))==='局域网对战' &&
    (await value(guest.page,'#mode'))==='局域网对战' &&
    host.starts.length===index && guest.starts.length===index)
  const a=host.starts.at(-1),b=guest.starts.at(-1)
  assert.deepEqual(a,b)
  assert.equal(a.config.mapId,map)
  assert.deepEqual(a.state.players.map(p=>p.race),races)
  const mapname=await value(host.page,'#mapname')
  assert.equal(await value(guest.page,'#mapname'),mapname)
  for(const [team,peer] of [host,guest].entries()){
    const css=await peer.page.locator('#battle').getAttribute('class')
    assert.equal(css.split(' ').includes('red'),team===1)
    assert.equal(await peer.page.locator('#badge').getAttribute('title'),['星盾联邦','熔铁机族','灵能星裔'][races[team]])
    assert.ok(await peer.page.locator('#pause').isHidden())
    assert.ok(await peer.page.locator('#modal').isHidden())
  }
  await compare(host,guest,s=>s.time>=.2,'matching server ticks')
  console.log('LAN match',index,mapname,'both teams connected')
}
async function leave(host,guest){
  await host.press('#lan')
  await host.press(menu('leave'))
  await visible(guest.page,'#reason')
  await guest.press(menu('leave'))
  await wait('return to offline game',async()=>
    (await value(host.page,'#mode'))==='人机遭遇战' &&
    (await value(guest.page,'#mode'))==='人机遭遇战')
}
try{
  const [line]=await once(child.stdout,'data',{signal:AbortSignal.timeout(5000)})
  const port=Number(String(line).match(/VANGUARD (\d+)/)?.[1])
  assert.ok(port)
  const origin='http://127.0.0.1:'+port
  browser=await chromium.launch({
    headless:true,channel:existsSync(chromium.executablePath())?undefined:'chrome',
    args:['--enable-unsafe-swiftshader','--enable-webgl','--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']
  })
  const [host,guest]=await Promise.all([player(false),player(true)])
  const A=host.page,B=guest.page
  await A.goto(origin)
  await visible(A,'#lan')
  await host.press('#lan')
  await host.press('[data-map="2"]')
  await host.press('[data-race="2"]')
  await host.press(menu('host'))
  const code=await value(A,'#roomcode')
  assert.match(code,/^\d{6}$/)
  const link=new URL(await A.locator('.address').first().textContent())
  assert.equal(link.searchParams.get('room'),code)
  assert.equal(link.port,String(port))
  assert.ok(Object.values(networkInterfaces()).flat().some(n=>n.address===link.hostname))
  await B.goto(link.href)
  await visible(B,'#code')
  assert.equal(await B.locator('#code').inputValue(),code)
  await guest.press('[data-race="1"]')
  await guest.press(menu('join'))
  await verify(host,guest,1,2,[2,1])

  const oldPop=host.latest.players[0].pop
  await host.press('[data-key="infantry"]')
  await visible(A,'#queue')
  await compare(host,guest,s=>s.entities.some(e=>e.team===0&&e.queue[0]?.key==='infantry'),'production queue')
  await wait('infantry delivered to both peers',()=>[host,guest].every(p=>
    p.events.some(e=>e.type==='spawn'&&e.team===0&&e.kind==='infantry')))
  await wait('HUD population increased',async()=>Number(await value(A,'#pop'))===oldPop+1)
  assert.equal(+await value(B,'#pop'),oldPop)
  await guest.press('[data-action="all"]')
  assert.match(await value(B,'#unitname'),/编队/)
  await B.touchscreen.tap(892,182)
  const move=await wait('touch squad command',()=>guest.commands.find(c=>c.type==='move'))
  assert.ok(move.ids.length>=10)
  await compare(host,guest,s=>s.entities.some(e=>e.team===1 && move.ids.includes(e.id)&&e.moving),'touch movement')
  await guest.press('[data-action="stop"]')
  console.log('Confirmed production and touch movement')

  await A.bringToFront()
  await A.keyboard.press('f')
  await visible(A,'#return')
  await A.keyboard.down('w')
  await A.mouse.down({button:'right'})
  await A.mouse.down({button:'left'})
  const control=await wait('FPS movement and trigger',()=>host.commands.find(c=>
    c.type==='control' && c.fire && c.aim && Math.hypot(c.dx,c.dz)>.9))
  await compare(host,guest,s=>s.entities.some(e=>e.team===0&&e.id===control.id&&e.order==='control'&&e.moving),'first-person movement')
  await wait('FPS shot received by both peers',()=>[host,guest].every(p=>
    p.events.some(e=>e.type==='shot'&&e.id===control.id)))
  await A.mouse.up({button:'left'})
  await A.mouse.up({button:'right'})
  await A.keyboard.press('g')
  await wait('Grenade detonation received by both peers',()=>[host,guest].every(p=>
    p.events.some(e=>e.type==='grenadeBlast'&&e.id===control.id)))
  await A.keyboard.up('w')
  await A.keyboard.press('f')
  await A.locator('#return').waitFor({state:'hidden'})
  await wait('FPS release',()=>host.commands.some(c=>c.type==='release' && c.id===control.id))
  await A.keyboard.press('b')
  await visible(A,'#target-action')
  await A.mouse.click(805,300)
  await wait('Missile received by both peers',()=>[host,guest].every(p=>p.events.some(e=>e.type==='missileBlast')))
  console.log('Confirmed guided missile, grenade, ADS, first-person movement, shot and return to command')

  const fighter=host.latest.entities.find(e=>e.team===0&&e.kind==='fighter')
  await A.keyboard.press('j')
  await visible(A,'#return')
  await A.keyboard.down('ShiftLeft')
  await A.keyboard.down('w')
  await wait('pilot climb input',()=>host.commands.some(c=>c.type==='control'&&c.id===fighter.id&&c.climb>0))
  await compare(host,guest,s=>s.entities.some(e=>e.id===fighter.id&&e.order==='control'&&
    e.y>fighter.y+.3&&e.speed>0&&e.vy>.1),'synchronized fighter climb')
  await A.keyboard.up('w')
  await A.keyboard.up('ShiftLeft')
  await A.keyboard.press('g')
  await compare(host,guest,s=>s.events.some(e=>e.type==='flare'&&e.id===fighter.id),'synchronized countermeasures')
  await A.keyboard.press('f')
  await A.locator('#return').waitFor({state:'hidden'})

  const bomber=host.latest.entities.find(e=>e.team===0&&e.kind==='bomber')
  await A.keyboard.press('o')
  await visible(A,'#return')
  await A.keyboard.down('Space')
  const airstrike=await compare(host,guest,s=>s.grenades.some(e=>e.bomb&&e.source===bomber.id&&e.y>0),
    'synchronized bomb flight')
  await A.keyboard.up('Space')
  const bomb=airstrike.grenades.find(e=>e.bomb&&e.source===bomber.id)
  await compare(host,guest,s=>s.events.some(e=>e.type==='grenadeBlast'&&e.grenade===bomb.id&&e.bomb),
    'synchronized bomb detonation')
  await A.keyboard.press('f')
  await A.locator('#return').waitFor({state:'hidden'})
  await leave(host,guest)
  console.log('Confirmed fighter climb, countermeasures and bomber airstrike on both peers')

  await host.press('#lan')
  await host.press('[data-map="5"]')
  await host.press(menu('editor'))
  await host.press(menu('clear'))
  await A.locator('#seed').fill('12873')
  await A.locator('#seed').press('Tab')
  await A.locator('#editor').scrollIntoViewIfNeeded()
  const rect=await A.locator('#editor').boundingBox()
  await A.mouse.click(rect.x+rect.width*.51,rect.y+rect.height*.71)
  await host.press(menu('save'))
  await host.press('[data-race="0"]')
  await host.press(menu('host'))
  const code2=await value(A,'#roomcode')
  await guest.press('#lan')
  await B.locator('#code').fill(code2)
  await guest.press('[data-race="2"]')
  await guest.press(menu('join'))
  await verify(host,guest,2,5,[0,2])
  const config=guest.starts.at(-1).config
  assert.equal(config.seed,12873)
  assert.ok(config.edits.some(e=>e.kind==='clear')&&config.edits.some(e=>e.kind==='rock'))
  await leave(host,guest)
  await host.press('#lan')
  await host.press('[data-map="7"]')
  await host.press('[data-race="0"]')
  await host.press(menu('host'))
  const code3=await value(A,'#roomcode')
  await guest.press('#lan')
  await B.locator('#code').fill(code3)
  await guest.press('[data-race="1"]')
  await guest.press(menu('join'))
  await verify(host,guest,3,7,[0,1])
  await A.bringToFront()
  const blue=host.starts.at(-1).state.entities.filter(u=>!u.team)
  const deckJet=blue.find(e=>e.deck==='parked')
  const transport=blue.find(e=>e.kind==='landing')
  const shipyard=blue.find(e=>e.kind==='dock')
  assert.equal(blue.filter(e=>e.kind==='hauler').length,2)
  await host.press('[data-key="usv"]')
  await compare(host,guest,s=>s.entities.some(u=>u.id===shipyard.id&&u.queue[0]?.key==='usv'),'shipyard queue')
  await A.keyboard.press('j')
  await visible(A,'#return')
  await A.keyboard.press('l')
  await compare(host,guest,s=>s.entities.some(u=>u.id===deckJet.id&&u.deck==='takeoff'&&u.deckProgress>.1),
    'carrier catapult')
  await compare(host,guest,s=>s.entities.some(u=>u.id===deckJet.id&&!u.deck&&u.y>6),'airborne carrier fighter')
  await A.keyboard.press('f')
  await A.locator('#return').waitFor({state:'hidden'})
  await A.keyboard.press('n')
  await visible(A,'#return')
  await A.keyboard.press('r')
  await compare(host,guest,s=>s.events.some(e=>e.id===transport.id&&e.type==='special'&&e.troops.length===5),
    'amphibious assault')
  await compare(host,guest,s=>s.events.some(e=>e.type==='spawn'&&e.team===0&&e.kind==='usv'),
    'unmanned patrol vessel delivery')
  await A.keyboard.press('f')
  await A.locator('#return').waitFor({state:'hidden'})
  await leave(host,guest)
  await host.press('#lan')
  await host.press(menu('defense'))
  await host.press('[data-map="0"]')
  await host.press(menu('host'))
  const code4=await value(A,'#roomcode')
  await guest.press('#lan')
  await B.locator('#code').fill(code4)
  await guest.press(menu('join'))
  await wait('assault and defense teams',async()=>
    await value(A,'#mode')==='守塔模式' && await value(B,'#mode')==='进攻方')
  await compare(host,guest,s=>s.defense?.phase==='prepare','both see preparation')
  assert.ok(await B.locator('[data-action=wave]').isHidden())
  assert.ok(await A.locator('[data-action=rate]').isHidden())
  await host.press('[data-action=wave]')
  await compare(host,guest,s=>s.defense?.wave===1&&s.entities.some(e=>e.wave===1),'first assault wave')
  await host.press('#lan')
  await host.press(menu('leave'))
  await visible(B,'#reason')
  await guest.press(menu('leave'))
  console.log('LAN siege, opposing roles, host-only wave launch and replicated reinforcements passed.')
  assert.deepEqual(errors,[])
  console.log('Packaged LAN browser test passed: invite link, direct code, squads, production, FPS, flight, edited map, catapult launch, marine landing, room exits.')
}finally{
  if(errors.length)console.error(errors)
  await browser?.close()
  if(child.exitCode===null&&child.signalCode===null){
    const exit=once(child,'exit')
    child.kill()
    await exit
  }
}
