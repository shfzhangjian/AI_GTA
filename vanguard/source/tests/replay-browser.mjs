// Run after building, with --cinema for the 7.1 duel or --pages for the published HTML.
// --full follows the desktop replay to its recorded finish at the fastest
// visible speed. No injected clock, game instance or simulation overrides.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'
import {PNG} from 'pngjs'
import {command,createGame,step,snapshot} from '../src/sim.js'
import {orders} from '../src/ai-tactics.js'

const live=process.argv.includes('--pages'),full=process.argv.includes('--full')
const cinema=process.argv.includes('--cinema')
const record=JSON.parse(readFileSync(new URL(cinema?'../src/match-cinema.json':'../src/match.json',import.meta.url),'utf8'))
const url=new URL(live?'https://shfzhangjian.github.io/AI_GTA/vanguard/':'../dist/index.html',import.meta.url)
url.searchParams.set('mode','replay')
if(cinema)url.searchParams.set('match','cinema')
if(live)url.searchParams.set('v',String(Date.now()))
const browser=await chromium.launch({channel:'chrome',headless:true,args:[
  '--enable-unsafe-swiftshader','--disable-background-timer-throttling',
  '--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding'
]})
const time=t=>t.split(':').reduce((a,b)=>60*a+Number(b),0)

// Compare the visible economy and damage readings against an independent
// playback of the same orders. The UI clock is rounded down to whole seconds.
function verifyReference(seconds,teams){
  const g=createGame(record.cfg)
  if(!cinema)g.legacyDuel=true
  g.modelOpponent=true
  let n=0
  for(let i=0;i<(seconds+1)*20;i++){
    if(record.turns[n]?.tick===g.tick){
      for(const [team,entry] of record.turns[n++].orders.entries()){
        if(entry.cmd)assert.equal(command(g,team,entry.cmd),entry.error||'')
      }
    }
    step(g,.05)
    if(i+1<seconds*20)continue
    const s=snapshot(g)
    if(teams.every((u,t)=>{
      const p=s.players[t],hq=s.entities.find(e=>e.kind==='hq'&&e.team===t)
      return u.money===p.credits&&u.pop===p.pop&&u.kills===p.kills&&u.hp===hq?.hp
    }))return
  }
  assert.fail('Displayed units differ from the unmodified replay at '+seconds+'s '+JSON.stringify(teams))
}
async function play(mobile){
  const device=mobile?'mobile':'desktop'
  const page=await browser.newPage({
    viewport:mobile?{width:390,height:844}:{width:1056,height:660},
    isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'zh-CN'
  })
  const errors=[],requests=[]
  page.setDefaultTimeout(35000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))})
  page.on('websocket',()=>requests.push('socket'))
  page.on('request',r=>{if(['fetch','xhr','eventsource'].includes(r.resourceType())&&/^https?:/.test(r.url()))requests.push(r.resourceType())})
  const el=s=>page.locator(s)
  const text=s=>el(s).textContent()
  const press=s=>mobile?el(s).tap():el(s).click()
  const seconds=async()=>time(await text('#watch-time'))
  // Both openings are identical. Compare the second decision, which differs
  // between the two recordings, after the HUD has published it.
  const checkMatch=async()=>{
    await page.waitForFunction(()=>document.querySelector('#watch-time').textContent
      .split(':').reduce((t,n)=>60*t+Number(n),0)>=21)
    const current=await page.evaluate(()=>({
      clock:document.querySelector('#watch-time').textContent,
      teams:[...document.querySelectorAll('[data-watch-team]')].map(b=>b.title)
    }))
    const at=time(current.clock)
    assert.ok(at<40,'missed second decision at '+at)
    for(const [team,{action}] of record.turns[1].orders.entries())
      assert.ok(current.teams[team].endsWith(' · '+orders[action]),current.teams[team])
  }
  const active=async value=>assert.equal(await el('#watch-director').getAttribute('aria-pressed'),String(value))
  const label=()=>text('#watch-director b')
  const settle=()=>page.evaluate(()=>new Promise(done=>{
    const at=performance.now()
    function next(t){if(t-at>300)done();else requestAnimationFrame(next)}
    requestAnimationFrame(next)
  }))
  const controls=async()=>{
    const blocked=await page.locator('#watch-bar button').evaluateAll(nodes=>nodes.filter(b=>{
      const r=b.getBoundingClientRect()
      return r.left<-.1||r.top<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1||
        !b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
    }).map(b=>b.id||b.title))
    assert.deepEqual(blocked,[],device+' obstructed controls')
  }
  const readonly=async()=>{
    for(const s of ['#command','#production','#fp-controls','#target-action','#wing','#fleet','#ship-orders','#supply','#voice-menu','#lan']){
      assert.ok(await el(s).isHidden(),device+' spectator can interact with '+s)
    }
    assert.equal(await page.evaluate(()=>!!document.pointerLockElement),false)
  }
  const picture=async()=>{
    const {width,height}=page.viewportSize()
    const image=PNG.sync.read(await page.screenshot({clip:{x:Math.floor(width*.18),y:Math.floor(height*.24),width:Math.floor(width*.64),height:Math.floor(height*.45)}}))
    const colors=new Set()
    for(let i=0;i<image.data.length;i+=48)colors.add(image.data.readUInt32LE(i))
    assert.ok(colors.size>20,device+' blank battle view')
    return image.data
  }
  const status=()=>page.evaluate(()=>{
    const read=id=>document.getElementById(id).textContent
    const canvas=document.getElementById('minimap')
    const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
    let hash=0
    for(const c of new Uint32Array(pixels.buffer))hash=Math.imul(hash^c,16777619)
    return {money:Number(read('money').replaceAll(',','')),pop:+read('pop'),kills:+read('kills'),
      hp:parseInt(read('hp')),unit:read('unitname'),queue:read('queue'),time:read('watch-time'),hash}
  })
  try{
    const response=await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:90000})
    assert.ok(response?.ok())
    await el('#watch-bar').waitFor()
    await el('#replay-controls').waitFor()
    assert.equal(await text('#mode'),'双 AI 回放')
    assert.equal(await text('#watch-count'),'实战回放')
    assert.equal(await text('#replay-speed'),'1×')
    await active(true);await controls();await readonly()
    await page.waitForFunction(()=>!document.body.classList.contains('fp')&&
      [...document.querySelectorAll('[data-watch-team] b')].every(b=>b.textContent&&b.textContent!=='待命'))
    const overhead=await picture(),first=await label()
    await page.waitForFunction(()=>document.body.classList.contains('fp')&&
      document.querySelector('#watch-director b').textContent.endsWith('视角'),null,{timeout:90000})
    const cockpit=await picture(),second=await label()
    assert.ok(!overhead.equals(cockpit))
    await readonly()
    console.log(device,'director',first,'→',second)
    await press('#replay-toggle')
    assert.equal(await text('#replay-toggle'),'继续')
    const paused=await seconds()
    const {width,height}=page.viewportSize()
    if(mobile)await page.touchscreen.tap(width/2,height/2)
    else await page.mouse.click(width/2,height/2)
    await active(false)
    assert.equal(await label(),'已关闭')
    assert.ok(await el('body.fp').count()===0)
    const teams=[]
    for(const team of [0,1]){
      await press('[data-watch-team="'+team+'"]')
      await settle()
      assert.ok(await el('[data-watch-team="'+team+'"].follow').isVisible())
      const before=await status()
      assert.equal(before.unit,'指挥中心')
      teams.push(before)
      // G is a camera command in overview. Its viewport rectangle changes
      // minimap pixels even while paused. Restore the exact view and compare
      // every pixel again before testing blocked gameplay commands.
      await page.keyboard.press('g')
      await settle()
      const front=await status()
      assert.notEqual(front.hash,before.hash,device+' front camera should move')
      assert.deepEqual({...front,hash:before.hash},before,device+' front camera changed team data')
      await press('[data-watch-team="'+team+'"]')
      await settle()
      assert.deepEqual(await status(),before,device+' team camera did not restore paused map')
      // Try real combat hotkeys, a map order and the dormant command buttons.
      // Even an accessibility click reaching a hidden control must be inert.
      for(const key of ['q','f','j','k','r','e','c','x','b','t'])await page.keyboard.press(key)
      if(mobile)await page.touchscreen.tap(width*.56,height*.46)
      else await page.mouse.click(width*.56,height*.46,{button:'right'})
      await page.evaluate(()=>{
        for(const selector of ['#orders [data-action=attack]','#orders [data-action=fps]','#orders [data-action=all]',
          '#orders [data-action=stop]','#ledger [data-key=hauler]','#ship-orders [data-action=deck]']){
          document.querySelector(selector)?.click()
        }
      })
      await settle()
      await readonly()
      assert.deepEqual(await status(),before,device+' spectator changed units during pause')
    }
    assert.equal(await seconds(),paused)
    verifyReference(paused,teams)
    await press('#watch-director')
    await active(true)
    if(!mobile){
      await page.keyboard.press('v');await active(false)
      await page.keyboard.press('v');await active(true)
    }else{
      await page.setViewportSize({width:844,height:390})
      await settle();await controls()
    }
    for(const speed of [2,4,1,2,4]){
      await press('#replay-speed')
      assert.equal(await text('#replay-speed'),speed+'×')
    }
    assert.equal(await seconds(),paused)
    await press('#replay-toggle')
    assert.equal(await text('#replay-toggle'),'暂停')
    await page.waitForFunction(t=>document.querySelector('#watch-time').textContent.split(':').reduce((a,b)=>a*60+Number(b),0)>t+3,paused)
    await checkMatch()
    assert.equal(await text('#watch-count'),'实战回放')
    console.log(device,'pause, manual control, locked orders, HUD reference and 4× passed')
    if(full&&!mobile){
      const result=record.result
      const progress=setInterval(async()=>{
        try{console.log('Replay at',await text('#watch-time'))}catch{}
      },30000)
      try{
        await page.waitForFunction(()=>/失步|获胜/.test(document.querySelector('#watch-count').textContent),null,
          {polling:350,timeout:Math.max(120000,result.time*1300)})
      }finally{clearInterval(progress)}
      assert.equal(await text('#watch-count'),result.winner?'红方获胜':'蓝方获胜')
      assert.equal(await seconds(),Math.floor(result.tick/20))
      assert.equal(await text('#replay-toggle'),'重播')
      await press('#replay-toggle')
      await page.waitForFunction(()=>document.querySelector('#watch-count').textContent==='实战回放')
      assert.ok(await seconds()<5)
      await active(true)
      await checkMatch()
      console.log('Replay confirmed winner',result.winner,'after',result.tick,'ticks and restarted')
    }
    await press('#watch-exit')
    await el('#watch-bar').waitFor({state:'hidden'})
    assert.equal(new URL(page.url()).searchParams.get('mode'),null)
    assert.equal(new URL(page.url()).searchParams.get('match'),null)
    assert.equal(await text('#mode'),'人机遭遇战')
    assert.equal(await el('body.observing').count(),0)
    await el('#production').waitFor()
    assert.deepEqual(requests,[],device+' replay contacted a model or network room')
    assert.deepEqual(errors,[])
    console.log(device,'returned to normal single-player')
  }catch(err){
    console.error(device,await page.evaluate(()=>[document.body.className,...['loading','watch-time','watch-count','watch-director','replay-toggle'].map(id=>document.getElementById(id)?.textContent)]).catch(()=>[]),errors)
    throw err
  }finally{await page.close()}
}
try{
  await play(false)
  await play(true)
}finally{await browser.close()}
