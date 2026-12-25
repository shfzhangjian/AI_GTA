// Integration tests use the actual HTTP + WebSocket host and ephemeral ports.
// The second match accelerates only the server's interval, leaving simulation
// steps, command handling, wire format and both peers unmodified.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as delay} from 'node:timers/promises'
import {WebSocket} from 'ws'
import {createMap} from '../src/maps.js'
import {DEFS} from '../src/sim.js'

async function serve(run,fast=false) {
  const args=fast ? ['--input-type=module','--eval',`
    const schedule=globalThis.setInterval
    globalThis.setInterval=(fn,ms,...args)=>schedule(fn,ms===50?3:ms,...args)
    await import('./server.mjs')`] : ['server.mjs']
  const child=spawn(process.execPath,args,{
    cwd:new URL('../',import.meta.url),env:{...process.env,PORT:'0'},
    stdio:['ignore','pipe','inherit']
  })
  const sockets=new Set()
  try {
    const port=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('LAN server startup timeout')),5000)
      child.once('error',reject)
      child.once('exit',code=>{clearTimeout(timer);reject(Error('LAN host exited '+code))})
      child.stdout.on('data',buf=>{
        const m=/VANGUARD (\d+)/.exec(String(buf))
        if(m){clearTimeout(timer);resolve(+m[1])}
      })
    })
    const base='127.0.0.1:'+port
    const info=await fetch('http://'+base+'/api/lan')
    assert.equal(info.status,200)
    const {addresses}=await info.json()
    assert.ok(Array.isArray(addresses))
    for(const a of addresses)assert.equal(new URL(a).port,String(port))
    await run(async()=>{
      const ws=new WebSocket('ws://'+base+'/battle',{origin:'http://'+base})
      sockets.add(ws)
      const inbox=[],pending=new Set()
      let ticks=0
      ws.on('message',data=>{
        const msg=JSON.parse(data)
        if(msg.type==='tick')ticks++
        for(const q of pending){
          if(q.match(msg)){
            pending.delete(q)
            clearTimeout(q.timer)
            q.resolve(msg)
            return
          }
        }
        if(msg.type==='tick'&&inbox.at(-1)?.type==='tick')inbox.pop()
        inbox.push(msg)
      })
      ws.on('close',()=>{
        sockets.delete(ws)
        for(const q of pending){
          clearTimeout(q.timer)
          q.reject(Error('Socket closed waiting for '+q.type))
        }
      })
      await once(ws,'open')
      return {
        send:m=>ws.send(JSON.stringify(m)),
        order:cmd=>ws.send(JSON.stringify({type:'command',cmd})),
        recv(type,predicate=()=>true,timeout=12000){
          const match=m=>m.type===type&&predicate(m)
          const index=inbox.findIndex(match)
          if(index>=0)return Promise.resolve(inbox.splice(index,1)[0])
          return new Promise((resolve,reject)=>{
            const q={match,type,resolve,reject}
            q.timer=setTimeout(()=>{
              pending.delete(q)
              reject(Error('Timed out waiting for '+type+'; inbox '+inbox.map(x=>x.type)))
            },timeout)
            pending.add(q)
          })
        },
        disconnect:()=>ws.close(),
        get ticks(){return ticks}
      }
    })
  }finally{
    for(const ws of sockets)ws.terminate()
    if(child.exitCode===null&&child.signalCode===null){
      const closed=once(child,'exit')
      child.kill()
      await closed
    }
  }
}

await serve(async open=>{
  const [host,guest,extra]=await Promise.all([open(),open(),open()])
  const edits=[{kind:'clear'},{kind:'rock',x:-2840,z:1200},{kind:'tree',x:0,z:880}]
  const settings={mapId:5,seed:30275,edits}
  host.send({type:'create',race:2,...settings})
  const seat=await host.recv('seat')
  const code=seat.code
  assert.match(code,/^\d{6}$/)
  assert.equal(seat.team,0)
  assert.ok(seat.token)
  assert.deepEqual(seat.config,settings)
  await host.recv('waiting')
  await delay(110)
  assert.equal(host.ticks,0)
  guest.send({type:'join',code:'000000',race:0})
  assert.ok((await guest.recv('error')).reason)
  guest.send({type:'join',code,race:1})
  const guestSeat=await guest.recv('seat')
  assert.equal(guestSeat.team,1)
  assert.notEqual(guestSeat.token,seat.token)
  assert.deepEqual(guestSeat.config,settings)
  const [s0,s1]=await Promise.all([host.recv('start'),guest.recv('start')])
  assert.deepEqual(s0,s1)
  assert.deepEqual(s0.config,settings)
  assert.deepEqual(s0.state.players.map(p=>p.race),[2,1])
  assert.equal(s0.state.winner,null)
  assert.equal(s0.state.time,0)
  const map=createMap(s0.config.mapId,s0.config.seed,s0.config.edits)
  assert.equal(map.obstacles.length,2)
  extra.send({type:'join',code,race:0})
  assert.ok((await extra.recv('error')).reason)
  const scout=s0.state.entities.find(e=>!e.team && e.kind==='scout' && e.x>-3770)
  const hq=s0.state.entities.find(e=>e.team===1&&e.kind==='hq')
  guest.order({type:'control',id:scout.id,dx:1,dz:0,yaw:1,fire:true})
  assert.ok((await guest.recv('error')).reason)
  host.order({type:'train',kind:'infantry',id:hq.id})
  assert.ok((await host.recv('error')).reason)
  host.order({type:'build',kind:'turret',x:-2840,z:1200})
  assert.ok((await host.recv('error')).reason)
  guest.order({type:'train',kind:'infantry',id:hq.id})
  host.order({type:'move',ids:[scout.id],x:-3420,z:1130})
  const find=(m,id)=>m.state.entities.find(e=>e.id===id)
  const moving=m=>find(m,scout.id).x>scout.x+.1 && find(m,hq.id).queue.length===1
  const [a,b]=await Promise.all([host.recv('tick',moving),guest.recv('tick',moving)])
  assert.deepEqual(a.state,b.state)
  assert.equal(find(a,scout.id).order,'move')
  assert.equal(find(a,hq.id).queue[0].key,'infantry')

  guest.disconnect()
  await host.recv('disconnected')
  const before=host.ticks
  await delay(170)
  assert.equal(host.ticks,before)
  extra.send({type:'resume',code,token:'not-a-seat'})
  assert.ok((await extra.recv('error')).reason)
  const back=await open()
  back.send({type:'resume',code,token:guestSeat.token})
  const recovered=await back.recv('seat')
  assert.equal(recovered.team,1)
  assert.equal(recovered.code,code)
  const [fresh,resumed]=await Promise.all([host.recv('start'),back.recv('start')])
  assert.deepEqual(fresh,resumed)
  assert.deepEqual(fresh.config,settings)
  assert.ok(fresh.state.time>=a.state.time)
  assert.equal(find(fresh,hq.id).queue[0].key,'infantry')
  back.order({type:'cancel',id:hq.id,index:0})
  await host.recv('tick',m=>m.state.time>fresh.state.time&&find(m,hq.id).queue.length===0)
  const both=async predicate=>{
    const [a,b]=await Promise.all([host.recv('tick',predicate),back.recv('tick',predicate)])
    assert.deepEqual(a.state,b.state,'authoritative projectile differs between peers')
    return a.state
  }
  const toss={type:'grenade',id:scout.id,yaw:Math.PI/2,pitch:.05}
  back.order(toss)
  assert.ok((await back.recv('error')).reason)
  host.order({type:'control',id:scout.id,dx:0,dz:0,yaw:Math.PI/2,aim:true})
  host.order(toss)
  const release=await both(m=>m.state.grenades.length>0)
  const grenade=release.grenades[0]
  assert.equal(grenade.source,scout.id)
  const owner=release.entities.find(e=>e.id===scout.id)
  assert.ok(owner.aiming && owner.grenadeCooldown>0)
  host.order(toss)
  assert.ok((await host.recv('error')).reason)
  const detonation=await both(m=>m.state.events.some(e=>e.type==='grenadeBlast'&&e.grenade===grenade.id))
  assert.equal(detonation.grenades.length,0)
  host.order({type:'release',id:scout.id})
  const artillery=s0.state.entities.find(e=>e.kind==='missile'&&e.team===1)
  back.order({type:'bombard',ids:[artillery.id],x:artillery.x-28,z:artillery.z})
  const launch=await both(m=>m.state.missiles.length>0)
  const rocket=launch.missiles[0]
  assert.equal(rocket.source,artillery.id)
  assert.equal(rocket.team,1)
  const hit=await both(m=>m.state.events.some(e=>e.type==='missileBlast'&&e.missile===rocket.id))
  assert.equal(hit.missiles.length,0)
  assert.ok(hit.entities.find(e=>e.id===artillery.id).cooldown>0)
  const jet=s0.state.entities.find(e=>!e.team&&e.kind==='fighter')
  const steering={type:'control',id:jet.id,dx:1,dz:0,yaw:Math.PI/2,pitch:-.1,climb:1}
  back.order(steering)
  assert.ok((await back.recv('error')).reason)
  host.order(steering)
  const flight=await both(m=>find(m,jet.id).order==='control'&&find(m,jet.id).vy>.3)
  const flying=flight.entities.find(u=>u.id===jet.id)
  assert.ok(flying.y>0&&flying.speed>0)
  host.order({type:'flare',id:jet.id})
  const decoy=await both(m=>m.state.events.some(e=>e.type==='flare'&&e.id===jet.id))
  assert.ok(decoy.entities.find(u=>u.id===jet.id).flareCooldown>0)
  host.order({type:'release',id:jet.id})
  const bomber=s0.state.entities.find(e=>e.team===1&&e.kind==='bomber')
  back.order({...steering,id:bomber.id,dx:-1,yaw:-Math.PI/2,fire:true})
  const sortie=await both(m=>m.state.grenades.some(p=>p.source===bomber.id&&p.bomb))
  assert.ok(sortie.grenades.some(p=>p.bomb&&p.y>0))
  await both(m=>m.state.events.some(e=>e.type==='grenadeBlast'&&e.bomb&&e.id===bomber.id))
  host.send({type:'leave'})
  const [endA,endB]=await Promise.all([host.recv('end'),back.recv('end')])
  assert.deepEqual(endA,endB)
  assert.ok(endB.reason)
  extra.send({type:'join',code,race:0})
  assert.ok((await extra.recv('error')).reason)
})

await serve(async open=>{
  const [host,guest]=await Promise.all([open(),open()])
  host.send({type:'create',mapId:7,race:0})
  const {code}=await host.recv('seat')
  guest.send({type:'join',code,race:1})
  const [a,b]=await Promise.all([host.recv('start'),guest.recv('start')])
  assert.deepEqual(a,b)
  assert.equal(a.config.mapId,7)
  const find=(s,id)=>s.entities.find(e=>e.id===id)
  const jet=a.state.entities.find(e=>!e.team&&e.deck==='parked')
  const sub=a.state.entities.find(e=>e.team&&e.kind==='submarine')
  const landing=a.state.entities.find(e=>!e.team&&e.kind==='landing')
  const synced=async check=>{
    const [x,y]=await Promise.all([host,guest].map(p=>p.recv('tick',m=>check(m.state))))
    assert.deepEqual(x,y)
    return x.state
  }
  guest.order({type:'deck',id:jet.id})
  assert.ok((await guest.recv('error')).reason)
  host.order({type:'deck',id:jet.id})
  guest.order({type:'special',id:sub.id})
  host.order({type:'special',id:landing.id})
  const deck=await synced(s=>find(s,jet.id).deck==='takeoff'&&find(s,sub.id).y<-.22&&find(s,landing.id).cargo===0)
  assert.equal(find(deck,jet.id).y,DEFS.carrier.deckHeight)
  const underwater=await synced(s=>s.missiles.some(p=>p.torpedo&&p.y<0))
  assert.ok(find(underwater,sub.id).submerged)
  const air=await synced(s=>!find(s,jet.id).deck)
  assert.ok(find(air,jet.id).y>DEFS.carrier.deckHeight)
  host.send({type:'leave'})
  await guest.recv('end')
})

await serve(async open=>{
  const [host,guest]=await Promise.all([open(),open()])
  host.send({type:'create',mapId:3,race:0,defense:true})
  const {code}=await host.recv('seat')
  guest.send({type:'join',code,race:1})
  const [a,b]=await Promise.all([host.recv('start'),guest.recv('start')])
  assert.deepEqual(a,b)
  assert.equal(a.config.defense,true)
  const d=a.state.defense
  assert.equal(d.phase,'prepare')
  guest.order({type:'nextWave'})
  assert.ok((await guest.recv('error')).reason)
  host.order({type:'nextWave'})
  const both=async check=>{
    const [x,y]=await Promise.all([host,guest].map(p=>p.recv('tick',m=>check(m.state))))
    assert.deepEqual(x,y)
    return x.state
  }
  const wave=await both(s=>s.defense.phase==='active')
  const soldier=wave.entities.find(u=>u.wave===1)
  guest.order({type:'stop',ids:[soldier.id]})
  assert.ok((await guest.recv('error')).reason)
  const paid=await both(s=>s.events.some(e=>e.type==='waveClear'))
  assert.equal(paid.defense.bonus,d.reward)
  assert.equal(paid.defense.phase,'prepare')
  guest.send({type:'leave'})
  await host.recv('end')
},true)

await serve(async open=>{
  const [host,guest]=await Promise.all([open(),open()])
  host.send({type:'create',mapId:0,race:0})
  const {code}=await host.recv('seat')
  guest.send({type:'join',code,race:2})
  const {state}=await host.recv('start')
  await guest.recv('start')
  const hq=state.entities.find(e=>e.kind==='hq'&&e.team===1)
  const airport=state.entities.find(u=>!u.team&&u.kind==='airfield')
  for(let i=0;i<2;i++)host.order({type:'train',kind:'bomber',id:airport.id})
  host.order({type:'research',key:'weapons',id:state.entities.find(u=>!u.team&&u.kind==='lab').id})
  const launch=await host.recv('tick',m=>m.state.time>=35)
  const ids=launch.state.entities.filter(e=>!e.team&&['fighter','bomber','heli'].includes(e.kind)).map(e=>e.id)
  assert.equal(ids.length,5)
  host.order({type:'attack',ids,target:hq.id})
  const ended=m=>m.state.winner!==null
  const [a,b]=await Promise.all([host.recv('tick',ended,15000),guest.recv('tick',ended,15000)])
  assert.deepEqual(a,b)
  assert.equal(a.state.winner,0)
  assert.ok(!a.state.entities.some(e=>e.id===hq.id))
  assert.ok(a.state.events.some(e=>e.type==='death'&&e.id===hq.id))
  const count=guest.ticks
  await delay(60)
  assert.equal(guest.ticks,count)
  guest.send({type:'leave'})
  await host.recv('end')
},true)
console.log('LAN passed: HTTP discovery, custom terrain, lobby, ownership, sync, pause, resume, grenades, ADS, missiles, aircraft, flares, bombs, fleet, takeoff, diving, landing, tower defense, leave and full PvP victory.')

// The host sends the board ID once. Two independent peers see the same
// cargo manifest and reserve schedule without transferring any DEM arrays.
await serve(async open=>{
  const [host,guest]=await Promise.all([open(),open()])
  host.send({type:'create',mapId:10,race:0})
  const seat=await host.recv('seat')
  guest.send({type:'join',code:seat.code,race:1})
  const [start,other]=await Promise.all([host.recv('start'),guest.recv('start')])
  assert.deepEqual(start,other)
  assert.equal(start.config.mapId,10)
  assert.equal(start.state.reserves.at,35)
  const ship=start.state.entities.find(u=>u.team===0&&u.assault===1)
  assert.ok(ship&&!ship.canLand&&ship.autoLand&&ship.cargo===7)
  host.order({type:'special',id:ship.id})
  const landed=m=>m.state.events.some(e=>e.type==='special'&&e.id===ship.id&&e.troops?.length===7)
  const [a,b]=await Promise.all([host.recv('tick',landed),guest.recv('tick',landed)])
  assert.deepEqual(a.state,b.state)
  assert.equal(a.state.entities.find(e=>e.id===ship.id).cargo,0)
  assert.deepEqual(a.state.entities.filter(e=>e.landingFrom===ship.id).map(e=>e.kind),ship.manifest)
  assert.ok(a.state.time>16&&a.state.time<24)
},true)
console.log('Two LAN peers verified synchronized amphibious deployment and reserve schedule.')
