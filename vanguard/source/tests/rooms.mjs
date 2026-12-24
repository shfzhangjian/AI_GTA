// Exercise the transport-independent host as a browser would, then the
// actual WebSocket adapter. No client-supplied player/team field is trusted.
import assert from 'node:assert/strict'
import {webcrypto} from 'node:crypto'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import {WebSocket} from 'ws'
import {Room} from '../src/room.js'
import {createGame,snapshot} from '../src/sim.js'

globalThis.crypto??=webcrypto

function open(options={}){
  const create={type:'create',race:2,seed:54,...options}
  const room=new Room('alpha',create)
  const inbox=new Map()
  room.send=(peer,msg)=>{
    if(!inbox.has(peer))inbox.set(peer,{})
    inbox.get(peer)[msg.type]=msg
  }
  assert.equal(room.join('host',create),'')
  return {
    room,read:peer=>inbox.get(peer),
    join:(id,race=0)=>assert.equal(room.join(id,{type:'join',race}),''),
    action:(id,cmd)=>room.handle(id,{type:'command',cmd})
  }
}
const launch={type:'launch'},leave={type:'leave'}
const control=id=>({type:'control',id,dx:.8,dz:0,yaw:1,pitch:0})
const get=(state,id)=>state.entities.find(e=>e.id===id)

// Omitted mode still has the original auto-start and disconnect semantics.
{
  const {room,read,join}=open({defense:true})
  assert.equal(read('host').seat.mode,'duel')
  assert.ok(read('host').waiting)
  join('guest')
  assert.equal(read('guest').start.mode,'duel')
  assert.equal(read('guest').start.state.defense.total,6)
  room.handle('guest',leave)
  assert.ok(room.closed&&read('host').end)
}
{
  const {room,read,join}=open({mode:'versus',defense:true,mapId:5,edits:[null,{kind:'clear'},{kind:'tree',x:999999,z:0},{kind:'rock',x:600,z:750}]})
  assert.equal(read('host').seat.id,0)
  assert.deepEqual(read('host').seat.config,{mapId:5,seed:54,edits:[{kind:'clear'},{kind:'rock',x:600,z:750}]})
  assert.equal(read('host').lobby.canStart,false)
  room.handle('host',launch)
  assert.ok(read('host').error)
  join('a',0)
  assert.equal(read('host').lobby.canStart,true)
  room.handle('a',launch)
  assert.match(read('a').error.reason,/房主/)
  assert.equal(room.game,null)
  room.handle('host',{type:'switch',team:1})
  assert.equal(read('host').seat.team,1)
  assert.equal(read('a').lobby.canStart,false)
  assert.equal(read('a').seat.team,1)
  join('b',1)
  assert.equal(read('b').seat.team,0)
  room.handle('b',{type:'switch',team:1})
  assert.match(read('b').error.reason,/已满/)
  room.handle('b',{type:'switch',team:'0'})
  assert.match(read('b').error.reason,/无效/)
  const first=read('a').seat
  room.drop('a')
  assert.equal(read('host').lobby.players.find(p=>p.id===first.id).connected,false)
  assert.equal(read('host').lobby.canStart,false)
  assert.ok(room.join('a',{type:'resume',token:'invalid'}))
  const resume={type:'resume',token:first.token}
  assert.equal(room.join('again',resume),'')
  assert.equal(read('again').seat.id,first.id)
  assert.ok(room.join('replay',resume))
  room.handle('again',leave)
  assert.ok(read('again').end)
  assert.equal(room.players.length,2)
  assert.ok(room.join('replay',resume))
  join('c',0)
  assert.equal(read('c').seat.id,first.id)
  assert.notEqual(read('c').seat.token,first.token)
  for(const p of room.players)assert.deepEqual(Object.keys(p).sort(),['connected','id','race','team'])
  room.handle('host',launch)
  assert.equal(room.players.length,3)
  assert.deepEqual(read('b').start.state.players.map(t=>t.race),[1,2])
  assert.equal(read('b').start.state.defense,undefined)
  assert.ok(room.join('late',{type:'join'}))
  room.handle('c',{type:'switch',team:1})
  assert.match(read('c').error.reason,/不能/)
  room.handle('host',launch)
  assert.match(read('host').error.reason,/已开始/)
  room.handle('c',leave)
  room.tick()
  assert.equal(read('host').roster.players.length,2)
  assert.equal(read('host').tick.state.time,.05)
  room.handle('b',leave)
  assert.equal(read('host').tick.state.winner,1)
  room.handle('host',leave)
  assert.ok(room.closed)
}

// A full lobby can still change pairings without ever admitting a third
// teammate. No guest may switch someone else or impersonate the host.
{
  const {room,join,read}=open({mode:'versus'})
  join('red',1);join('blue',0);join('other',2)
  const peers=['host','red','blue','other']
  const swap=id=>({type:'swap',id})
  const teams=()=>room.players.map(m=>m.team)
  const before=peers.map(p=>read(p).seat)
  room.handle('red',swap(0))
  assert.match(read('red').error.reason,/房主/)
  room.handle('host',swap(2))
  assert.match(read('host').error.reason,/对方/)
  room.handle('host',swap('1'))
  assert.match(read('host').error.reason,/选择/)
  room.drop('red')
  room.handle('host',swap(1))
  assert.match(read('host').error.reason,/重连/)
  assert.deepEqual(teams(),[0,1,0,1])
  assert.equal(room.join('red',{type:'resume',token:before[1].token}),'')
  room.handle('host',swap(1))
  assert.deepEqual(teams(),[1,0,0,1])
  for(const [i,peer] of peers.entries()){
    const {seat,lobby}=read(peer)
    assert.notEqual(seat,before[i])
    assert.deepEqual(seat,{...before[i],team:teams()[i]})
    assert.deepEqual(lobby.players,room.players)
    assert.ok(lobby.canStart)
  }
  room.handle('host',launch)
  assert.deepEqual(read('other').start.state.players.map(t=>t.race),[1,2])
  room.handle('host',swap(1))
  assert.match(read('host').error.reason,/不能/)
  assert.deepEqual(teams(),[1,0,0,1])
  room.handle('host',leave)
}

// Defense waves replace the normal red bot. Co-op should not receive any
// of the special opening reinforcements from the solo skirmish scripts.
for(let mapId=0;mapId<=8;mapId++){
  const {room,join,read}=open({mode:'coop',mapId})
  join('partner',1)
  room.handle('host',launch)
  const reference=createGame({defense:true,ai:false,races:[2,1],seed:54,mapId})
  assert.deepEqual(read('partner').start.state,snapshot(reference))
  room.handle('host',leave)
}

{
  const {room,read,join,action}=open({mode:'coop',mapId:3,difficulty:0})
  join('b');join('c');join('d')
  assert.ok(room.join('e',{type:'join'}))
  assert.deepEqual(room.players.map(p=>p.team),[0,0,0,0])
  room.handle('c',{type:'switch',team:1})
  assert.ok(read('c').error)
  room.handle('host',{type:'swap',id:1})
  assert.match(read('host').error.reason,/不能/)
  room.handle('host',launch)
  const initial=read('b').start.state
  const [a,b,c]=initial.entities.filter(e=>e.kind==='tank'&&!e.team)
  const hq=initial.entities.find(e=>e.kind==='hq'&&!e.team)
  const enemy=initial.entities.find(e=>e.kind==='tank'&&e.team)
  action('host',control(a.id))
  action('b',control(b.id))
  action('c',{type:'train',kind:'infantry',id:hq.id})
  action('d',{type:'nextWave'})
  room.tick()
  const t=read('d').tick.state
  assert.equal(t.defense.wave,1)
  assert.equal(t.defense.phase,'active')
  assert.equal(get(t,a.id).pilot,0)
  assert.equal(get(t,b.id).pilot,1)
  assert.equal(get(t,hq.id).queue[0].key,'infantry')
  assert.ok(t.players[0].credits<initial.players[0].credits)
  assert.equal(read('host').tick.state,t)
  const mustReject=cmd=>{
    delete read('b').error
    action('b',cmd)
    assert.ok(read('b').error?.reason,JSON.stringify(cmd))
  }
  for(const cmd of [
    {...control(a.id),pilot:0,team:0},control(enemy.id),{...control(c.id),yaw:NaN},
    {type:'stop',ids:[a.id]},{type:'stop',ids:[a.id+'']},{type:'release',id:a.id},
    {type:'attack',ids:[a.id],target:enemy.id},{type:'move',ids:[a.id],x:0,z:0},
    {type:'grenade',id:a.id,yaw:0,pitch:0},{type:'nextWave'},null,[],
  ])mustReject(cmd)
  action('c',{type:'move',ids:[a.id,b.id,c.id],x:c.x-30,z:c.z})
  room.tick()
  assert.equal(get(read('host').tick.state,c.id).order,'move')
  action('b',control(c.id))
  room.tick()
  const u=read('host').tick.state
  assert.equal(get(u,a.id).pilot,0)
  assert.equal(get(u,b.id).pilot,null)
  assert.equal(get(u,c.id).pilot,1)
  const pausedAt=room.game.time
  room.drop('b')
  for(let i=0;i<5;i++)room.tick()
  assert.equal(room.game.time,pausedAt, 'simulation must pause while a guest reconnects')
  assert.ok(read('host').disconnected)
  const token=read('b').seat.token
  assert.equal(room.join('renewed',{type:'resume',token}),'')
  assert.equal(get(read('renewed').start.state,c.id).pilot,null)
  assert.equal(get(read('renewed').start.state,a.id).pilot,0)
  action('renewed',control(c.id))
  room.handle('renewed',leave)
  room.tick()
  assert.equal(get(read('c').tick.state,c.id).pilot,null)
  assert.equal(room.players.length,3)
  assert.ok(!room.closed)
  room.handle('host',leave)
  assert.ok(read('c').end)
}

// Test grace periods without waiting 45 wall-clock seconds.
{
  const real=Date.now
  let now=real()
  try{
    Date.now=()=>now
    const {room,join}=open({mode:'versus'})
    join('a');join('b');join('c')
    room.drop('b')
    now+=45001
    room.tick()
    assert.equal(room.players.length,3)
    room.handle('host',launch)
    room.drop('a')
    now+=45001
    room.tick()
    assert.equal(room.players.length,2)
    assert.ok(room.live)
    room.drop('host')
    now+=45001
    room.tick()
    assert.ok(room.closed)
  }finally{Date.now=real}
}

// Real four-client LAN match, including shared transport serialisation and
// multiple people independently piloting planes from the same faction.
const child=spawn(process.execPath,['server.mjs'],{
  cwd:new URL('../',import.meta.url),env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']
})
const sockets=new Set()
async function waitFor(test,label){
  const start=Date.now()
  for(;;){
    const v=test()
    if(v)return v
    if(Date.now()-start>6000)throw Error('Timeout: '+label)
    await sleep(10)
  }
}
try{
  let banner=''
  child.stdout.on('data',data=>{banner+=data})
  const port=await waitFor(()=>/VANGUARD (\d+)/.exec(banner)?.[1],'startup')
  const connect=async()=>{
    const ws=new WebSocket('ws://127.0.0.1:'+port+'/battle')
    sockets.add(ws)
    const inbox=[]
    ws.on('message',raw=>{
      inbox.push(JSON.parse(raw))
      if(inbox.length>48)inbox.shift()
    })
    await once(ws,'open')
    return {
      send:msg=>ws.send(JSON.stringify(msg)),
      cmd:cmd=>ws.send(JSON.stringify({type:'command',cmd})),
      read:(type,pred=()=>true)=>waitFor(()=>{
        const i=inbox.findIndex(m=>m.type===type&&pred(m))
        if(i>=0)return inbox.splice(i,1)[0]
      },type),
      drop:()=>ws.close()
    }
  }
  const [host,red,blue,red2,aux]=await Promise.all(Array.from({length:5},connect))
  host.send({type:'create',mode:'versus',mapId:7,race:1})
  const {code}=await host.read('seat')
  for(const [index,p] of [red,blue,red2].entries()){
    p.send({type:'join',code,race:index})
    const seat=await p.read('seat')
    assert.equal(seat.id,index+1)
    assert.equal(seat.team,(index+1)%2)
    p.token=seat.token
  }
  const all=[host,red,blue,red2]
  const ready=await Promise.all(all.map(p=>p.read('lobby',m=>m.players.length===4)))
  for(const status of ready)assert.deepEqual(status,ready[0])
  assert.equal(ready[0].canStart,true)
  aux.send({type:'join',code})
  assert.match((await aux.read('error')).reason,/已满/)
  for(const teams of [[1,0,0,1],[0,1,0,1]]){
    host.send({type:'swap',id:1})
    await Promise.all(all.map(async (peer,i)=>{
      const seat=await peer.read('seat')
      const lobby=await peer.read('lobby',m=>m.players.length===4)
      assert.equal(seat.id,i)
      assert.equal(seat.team,teams[i])
      assert.deepEqual(lobby.players.map(p=>p.team),teams)
    }))
  }
  host.send(launch)
  const starts=await Promise.all(all.map(p=>p.read('start')))
  for(const start of starts)assert.deepEqual(start,starts[0])
  const t=starts[0].state
  const fighter=t.entities.find(e=>!e.team&&e.kind==='fighter'&&!e.deck)
  const parked=t.entities.find(e=>!e.team&&e.deck==='parked')
  const carrier=t.entities.find(e=>!e.team&&e.kind==='carrier')
  const other=t.entities.find(e=>e.team&&e.kind==='tank')
  host.cmd(control(parked.id))
  blue.cmd(control(fighter.id))
  red.cmd(control(other.id))
  const both=m=>get(m.state,parked.id).pilot===0&&get(m.state,fighter.id).pilot===2&&get(m.state,other.id).pilot===1
  const piloting=await Promise.all(all.map(p=>p.read('tick',both)))
  for(const msg of piloting)assert.deepEqual(msg,piloting[0])
  blue.cmd({type:'deck',id:carrier.id})
  assert.match((await blue.read('error')).reason,/队友/)
  host.cmd({type:'deck',id:parked.id})
  await blue.read('tick',m=>get(m.state,parked.id).deck==='takeoff')
  red.drop()
  await blue.read('disconnected')
  aux.send({type:'resume',code,token:red.token})
  assert.equal((await aux.read('seat')).id,1)
  const resumed=await Promise.all([host,aux,blue,red2].map(p=>p.read('start')))
  for(const m of resumed)assert.deepEqual(m,resumed[0])
  assert.equal(get(resumed[0].state,other.id).pilot,null)
  aux.send(leave)
  await aux.read('end')
  assert.equal((await host.read('roster')).players.length,3)
  await blue.read('tick',m=>m.state.time>resumed[0].state.time)
  host.send(leave)
  await Promise.all([host,red2,blue].map(p=>p.read('end')))
}finally{
  for(const ws of sockets)ws.terminate()
  if(child.exitCode==null&&child.signalCode==null){
    const exit=once(child,'exit')
    child.kill()
    await exit
  }
}
console.log('Rooms passed: legacy duels, lobby, balanced teams, full-lobby swaps, shared tower defense, pilot ownership, resume, leave and four-client LAN.')
