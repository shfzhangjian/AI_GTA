import {test} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import {createRelay} from '../server/index.mjs'
import {Rooms,roomURL,roomData,roomConfig} from '../src/rooms.js'

const regular={kind:'skate',track:1,level:2}
const custom={kind:'street',track:3,level:0,custom:{id:'fede000011112222',bpm:119.8,offset:1.27,title:'双人',grid:'ef01'.repeat(64)}}
const wait=async fn=>{
  const end=performance.now()+3500
  while(performance.now()<end){if(fn())return;await sleep(8)}
  assert.fail('Timeout waiting for '+fn.toString())
}
async function setup(t){
  const relay=createRelay()
  relay.server.listen(0,'127.0.0.1')
  await once(relay.server,'listening')
  const clients=[]
  t.after(async()=>{for(const c of clients)c.leave();await relay.close()})
  function user(){
    const events=[]
    const c=new Rooms({onEvent:e=>events.push(e)})
    c.events=events
    c.event=type=>events.findLast(e=>e.type===type)
    clients.push(c)
    return c
  }
  return {url:'http://127.0.0.1:'+relay.server.address().port,user}
}

test('relay address parsing, music grid and snapshot validation',()=>{
  assert.equal(roomURL('192.168.1.32'),'ws://192.168.1.32:5196/room')
  assert.equal(roomURL('http://127.0.0.1:5196/BeatShift.html?cache'),'ws://127.0.0.1:5196/room')
  assert.equal(roomURL('https://example.org/'),'wss://example.org/room')
  assert.equal(roomURL('wss://example.org/service/room'),'wss://example.org/service/room')
  assert.throws(()=>roomURL('file:///test'))
  assert.throws(()=>roomURL('ws://abc:pass@example.org'))
  assert.deepEqual(roomConfig({...custom,file:'never relayed'}),custom)
  assert.equal(roomConfig({...regular,kind:'bogus'}),null)
  assert.equal(roomConfig({...custom,custom:{...custom.custom,bpm:300}}),null)
  assert.equal(roomConfig({...custom,custom:{...custom.custom,grid:'ef'}}),null)
  assert.equal(roomData({score:1,lane:4}),null)
  assert.equal(roomData({score:Infinity}),null)
  assert.equal(roomData({score:0,payload:'not accepted'}),null)
})

test('four live seats, hero sync, clock sync, scores, rematch and disconnects',async t=>{
  const {url,user}=await setup(t)
  assert.equal((await fetch(url,{method:'HEAD'})).status,200)
  assert.equal((await fetch(url+'/src/rooms.js')).status,404)
  const a=user(),b=user(),c=user(),d=user(),extra=user()
  const {code}=await a.create(url,'发起',custom,2)
  assert.match(code,/^\d{6}$/)
  assert.equal(a.room.host,a.id)
  await assert.rejects(extra.join(url,'一个人','abc'),/六位/)
  await b.join(url,'伙伴',code,3)
  await c.join(url,'乙',code,1)
  await d.join(url,'丙',code,77)
  await assert.rejects(extra.join(url,'丁',code),/房间已满/)
  await wait(()=>[a,b,c,d].every(u=>u.room.players.length===4))
  for(const u of [a,b,c,d])assert.deepEqual(u.room.players.map(p=>p.hero),[2,3,1,0])
  assert.deepEqual(b.room.config,custom)
  b.start()
  await wait(()=>b.event('error')?.message.includes('房主'))
  a.start()
  await wait(()=>a.event('error')?.message.includes('准备'))
  for(const u of [a,b,c,d])u.ready()
  await wait(()=>a.room.players.every(p=>p.ready))
  d.ready(false)
  await wait(()=>!a.room.players.find(p=>p.id===d.id).ready)
  d.ready()
  await wait(()=>a.room.players.every(p=>p.ready))
  a.start()
  await wait(()=>[a,b,c,d].every(u=>u.event('start')))
  const at=a.event('start').at
  for(const u of [a,b,c,d]){
    assert.equal(u.room.phase,'playing')
    assert.equal(u.event('start').at,at)
    assert.ok(at-u.now()<=2300&&at-u.now()>500)
  }
  assert.equal(new Set([a,b,c,d].map(u=>u.id)).size,4)
  const move={score:12345,lane:3,x:.5,speed:7.1,accuracy:95.5,done:false}
  assert.ok(c.state(move))
  await wait(()=>b.event('state')?.id===c.id)
  assert.deepEqual(b.event('state').data,move)
  assert.equal(c.event('state'),undefined)
  assert.equal(d.state({score:'bogus'}),false)
  d.leave()
  await wait(()=>a.room.players.length===3)
  await assert.rejects(extra.join(url,'丁',code),/比赛已经开始/)
  assert.ok(a.finish({score:10}))
  assert.equal(a.finish({score:20}),false)
  assert.equal(a.state({score:30}),false)
  b.finish({score:30});c.finish({score:20})
  await wait(()=>[a,b,c].every(u=>u.room.phase==='results'))
  for(const u of [a,b,c])assert.deepEqual(u.room.players.map(p=>p.result.score),[10,30,20])
  a.rematch()
  await wait(()=>[a,b,c].every(u=>u.room.phase==='lobby'))
  for(const u of [a,b,c])assert.deepEqual(u.room.players.map(p=>p.hero),[2,3,1])
  assert.ok(c.room.players.every(p=>!p.ready&&!p.done&&!p.result))
  b.leave()
  for(const u of [a,c])u.ready()
  await wait(()=>a.room.players.length===2&&a.room.players.every(p=>p.ready))
  a.start()
  await wait(()=>c.room.round===2)
  c.leave()
  await wait(()=>a.event('close'))
  assert.equal(a.room,null)
  await assert.rejects(extra.join(url,'丁',code),/找不到/)
})

test('authoritative sender IDs, no join in progress, close on host exit',async t=>{
  const {url,user}=await setup(t)
  const a=user(),b=user()
  const {code}=await a.create(url,'A',regular)
  await b.join(url,'B',code)
  a.ready();b.ready()
  await wait(()=>a.room.players.length===2&&a.room.players.every(p=>p.ready))
  a.start()
  await wait(()=>b.room.phase==='playing')
  b._send({type:'finish',round:3,data:{score:999}})
  b._send({type:'finish',round:1,data:{score:-2}})
  await wait(()=>b.event('error')?.message.includes('数据'))
  b._send({type:'state',round:1,id:a.id,data:{score:200}})
  await wait(()=>a.event('state'))
  assert.equal(a.event('state').id,b.id)
  assert.ok(a.room.players.every(p=>!p.done))
  a.leave()
  await wait(()=>b.event('close'))
  assert.match(b.event('close').message,/房主/)
})

test('transport injection, request timeout and cancellation',async()=>{
  class Silent { close(){} }
  const r=new Rooms({WebSocket:Silent,timeout:25})
  await assert.rejects(r.create('localhost','a',regular),/超时/)
  const pending=r.join('localhost','a','123456')
  r.leave()
  await assert.rejects(pending,/取消/)
  assert.equal(r.id,null)
})
