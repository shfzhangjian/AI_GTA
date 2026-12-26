// Four isolated Chromium profiles on the packaged game, connected by the real
// LAN server. Only the local physics updates are accelerated after the real
// start signal. No state packets, match results or scores are injected.
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as wait} from 'node:timers/promises'
import {writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const port='39825'
const local='http://127.0.0.1:'+port+'/'
const server=spawn(process.execPath,[fileURLToPath(new URL('../play/lan.cjs',import.meta.url)),'--test'],{
  windowsHide:true,env:{...process.env,FROSTLIGHT_PORT:port}
})
server.stderr.on('data',d=>console.error(d.toString()))
const errors=[],pages=[]
const names=['林间鹿','雪团','松果','青松']
const checks={browserContexts:4,realServerCountdownMs:4000,acceleratedPhysics:true,games:[]}
const all=fn=>Promise.all(pages.map(fn))
const click=(p,s)=>p.evaluate(s=>document.querySelector(s).click(),s)
const until=(p,test,param,timeout=12000)=>p.waitForFunction(test,param,{polling:80,timeout})
let browser
try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('LAN server closed on startup')})])
  const {urls}=await (await fetch(local+'lan-info')).json()
  checks.privateIPv4=!!urls.length
  browser=await chromium.launch({channel:'chrome',headless:true,args:[
    '--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling',
    '--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio'
  ]})
  for(let i=0;i<4;i++){
    const context=await browser.newContext({viewport:{width:400,height:300}})
    const p=await context.newPage()
    pages.push(p)
    p.on('pageerror',e=>errors.push('P'+i+': '+(e.stack||e.message).slice(0,400)))
    p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errors.push('P'+i+': '+m.text().slice(0,250))})
    // Save rendering work for the separate real-time gameplay recording.
    await p.addInitScript(()=>{
      const next=window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame=cb=>next(frame=>setTimeout(()=>cb(performance.now()),77))
    })
    p.setDefaultTimeout(20000)
  }
  const host=pages[0]
  async function setup(page,i,link){
    await page.goto(link,{waitUntil:'domcontentloaded'})
    await until(page,()=>window.__park?.app.lan&&document.querySelector('#nick'),null,30000)
    await page.evaluate(()=>{__park.app.hq=false;__park.app.mute=true})
    await page.fill('#nick',names[i])
  }
  await setup(host,0,local+'?lan=1&qa=1')
  await click(host,'#lanCreate')
  await until(host,()=>__park.app.lan.room&&document.querySelector('.lan-link input'))
  const link=await host.inputValue('.lan-link input')
  const code=await host.evaluate(()=>__park.app.lan.code)
  assert.match(code,/^\d{6}$/)
  assert.equal(new URL(link).searchParams.get('room'),code)
  await Promise.all(pages.slice(1).map((p,i)=>setup(p,i+1,link+'&qa=1')))
  for(let i=1;i<4;i++){
    const p=pages[i]
    assert.equal(await p.inputValue('#roomCode'),code)
    await click(p,'#lanJoin')
    await until(p,i=>__park.app.lan.id===i&&__park.app.lan.room?.members.length===i+1,i)
  }
  await all(async p=>{
    await until(p,()=>__park.app.lan.room?.members.length===4&&__park.app.lan.peers.length===3)
    await click(p,'#backPark')
    await until(p,()=>__park.app.lan.peers.every(a=>a.b&&a.root.parent&&a.person.root.visible))
    assert.deepEqual(await p.evaluate(()=>__park.app.lan.room.members.map(m=>m.name)),names)
  })
  await host.keyboard.down('w')
  await all((p,i)=>until(p,i=>i?__park.app.lan.peers.find(a=>a.i===0)?.pos.z<14:__park.app.players[0].pos.z<14,i))
  await host.keyboard.up('w')
  checks.remoteMovement=true
  console.log('4 contexts joined from actual invitation link and synced movement')

  const ids=process.env.LAN_TEST_GAMES?.split(',').map(Number)??[0,1,2,3,4,5,6,7]
  for(const game of ids){
    // Restart the room clock between accelerated races. This also exercises
    // leaving and rejoining without reloading the page or clearing the profile.
    if(game!==ids[0]){
      await all(async p=>{
        await click(p,'#roomChip')
        await click(p,'#leaveRoom')
        await click(p,'#lan')
        await until(p,()=>document.querySelector('#nick'))
      })
      await click(host,'#lanCreate')
      await until(host,()=>__park.app.lan.room&&document.querySelector('.lan-link input'))
      const next=await host.evaluate(()=>__park.app.lan.code)
      for(let i=1;i<4;i++){
        await pages[i].fill('#roomCode',next)
        await click(pages[i],'#lanJoin')
        await until(pages[i],i=>__park.app.lan.id===i&&__park.app.lan.room?.members.length===i+1,i)
      }
      await all(async p=>{
        await until(p,()=>__park.app.lan.peers.length===3)
        await click(p,'#backPark')
      })
    }
    const leader=pages[game%4]
    await click(leader,'#roomChip')
    await leader.locator('#pickEvent').selectOption(String(game))
    await click(leader,'#lanDetails [data-net=invite]')
    await all(async p=>{
      await until(p,game=>__park.app.lan.race?.phase==='invite'&&__park.app.lan.race.game===game,game)
      if(p!==leader){
        await click(p,'#raceNotice [data-net=ready]')
        await until(p,()=>__park.app.lan.race.ready.includes(__park.app.lan.id))
      }
    })
    await until(leader,()=>__park.app.lan.race?.ready.length===4)
    await click(leader,'#lanDetails [data-net=start]')
    const starts=await all(async p=>{
      await until(p,game=>__park.app.lan.race?.phase==='running'&&__park.app.players[0]?.run?.g.id===game,game)
      return p.evaluate(()=>{const a=__park.app;return [a.lan.race.key,a.lan.race.start,a.players[0].run.key]})
    })
    assert.equal(new Set(starts.flatMap(r=>[r[0],r[2]])).size,1)
    assert.equal(new Set(starts.map(r=>r[1])).size,1)
    await all(p=>until(p,game=>__park.app.lan.peers.every(q=>q.game===game&&q.b&&[...q.pos].every(Number.isFinite)),game))
    await wait(Math.max(0,starts[0][1]-Date.now()+260))
    await all(p=>until(p,()=>__park.app.players[0]?.run?.wait<=0))
    if(process.env.LAN_CONTACTS&&(game===2||game===3)){
      // Drive actual clients at real time. Check both owner and spectator
      // copies of each reaction before accelerating through the rest of the race.
      await all(p=>p.keyboard.down('w'))
      await wait(game===2?1780:500)
      await host.keyboard.down(game===2?'a':'d')
      if(game===2)await pages[3].keyboard.down('a')
      await wait(805)
      await host.keyboard.up(game===2?'a':'d')
      await wait(1130)
      if(game===2)await pages[3].keyboard.up('a')
      if(game===3)await wait(1120)
      const views=await all(p=>p.evaluate(()=>{
        const {lan,players}=__park.app
        return [...players,...lan.peers].sort((a,b)=>a.i-b.i).map(q=>{
          const r=q.reaction
          return r&&r.fall?[r.kind,r.side,Number(r.age.toFixed(2))]:null
        })
      }))
      console.log('Observed impacts across the four clients',game,JSON.stringify(views))
      for(const v of views){
        assert.equal(v[0]?.[0],'player')
        assert.equal(v[1]?.[0],'player')
        if(game===2)assert.equal(v[3]?.[0],'rail')
      }
      await wait(3420)
      await all(async p=>{
        await p.keyboard.up('w')
        assert(await p.evaluate(()=>__park.app.players[0].state.speed>0&&!__park.app.players[0].reaction?.fall))
      })
    }
    const stats=await all(p=>p.evaluate(game=>{
      const {app,simulate,render}=__park, player=app.players[0],id=app.lan.id
      const key=(code,down)=>document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}))
      const step=1/30
      function run(seconds){
        for(let i=0;i<Math.round(seconds/step)&&!player.done;i++)simulate(step)
      }
      if(game<=3){
        if(game===0)run(id*.6)
        key('KeyW',true);run(70);key('KeyW',false)
      }
      if(game===4||game===5){
        // Use the displayed timeline and press E near the marker on each pass.
        const cycle=game===4?5:3
        const marks=[.5,.63,.38,.55,.44,.65,.4,.57,.36,.52]
        const direction=[1,-1,-1,1,-1,1,1,-1,1,-1]
        for(let i=0;i<10&&!player.done;i++){
          const at=(i+.05+.9*(direction[i]===1?marks[i]:1-marks[i]))*cycle
          run(Math.max(0,at-player.state.elapsed+.045*id))
          key('KeyE',true);run(.033);key('KeyE',false);run(.033)
        }
        run(3)
      }
      if(game===6)for(let i=0;i<3&&!player.done;i++){
        key('KeyE',true);run(.89+id*.024);key('KeyE',false);run(20)
      }
      if(game===7)for(let i=0;i<30&&!player.done;i++){
        key('KeyE',true);run(.345+i%4*.12);key('KeyE',false);run(1.3)
      }
      render()
      return {name:player.run.g.name,score:player.done?.score,stat:player.state.stat,valid:[...player.camera.position,...player.person.root.position].every(Number.isFinite)}
    },game))
    assert.ok(stats.every(s=>s.valid&&Number.isFinite(s.score)),'Unfinished '+game+' '+JSON.stringify(stats))
    await all(p=>until(p,()=>__park.app.lan.race.phase==='done'&&document.querySelectorAll('#raceNotice .lan-ranks .row').length===4))
    const leaderboards=await all(p=>p.evaluate(()=>__park.app.lan.race.results.slice().sort((a,b)=>a.id-b.id)))
    for(const list of leaderboards){
      assert.deepEqual(list.map(x=>x.name),names)
      assert.deepEqual(list.map(x=>x.score),stats.map(s=>Math.round(s.score*100)/100))
    }
    const result={game,name:stats[0].name,leader:game%4,verifiedPeersPerClient:3,matchingLeaderboards:4,scores:leaderboards[0].map(x=>x.score)}
    checks.games.push(result);console.log(JSON.stringify(result))
    await all(async p=>{
      await p.keyboard.down('q')
      await until(p,()=>!__park.app.players[0].run)
      await p.keyboard.up('q')
    })
    await all(p=>until(p,()=>__park.app.lan.peers.every(q=>q.game===-1)))
    assert.deepEqual(errors,[])
  }
  checks.errors=errors
  if(!process.env.LAN_TEST_GAMES)await writeFile(new URL('./lan-all.json',import.meta.url),JSON.stringify(checks,null,2)+'\n')
} catch(e){
  console.error(errors)
  for(const p of pages)console.error(await p.evaluate(()=>{
    const a=window.__park?.app
    return {text:document.body.innerText.slice(0,260),id:a?.lan?.id,phase:a?.lan?.race?.phase,me:a?.players[0]?.state?.stat,peers:a?.lan?.peers.map(r=>[r.i,r.game,r.mode])}
  }).catch(()=>null))
  throw e
}finally{
  await browser?.close();server.kill()
}
