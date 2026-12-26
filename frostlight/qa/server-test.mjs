import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {WebSocket} from 'ws'
import {randomInt} from 'node:crypto'
import {setTimeout as wait} from 'node:timers/promises'
import {fileURLToPath} from 'node:url'

const port=String(process.env.FROSTLIGHT_TEST_PORT||randomInt(42001,46000))
const local='http://127.0.0.1:'+port
const launcher=process.argv[2]||fileURLToPath(new URL('../play/lan.cjs',import.meta.url))
const server=spawn(process.execPath,[launcher,'--test'],{
  windowsHide:true,env:{...process.env,FROSTLIGHT_PORT:port}
})
const connections=[]
server.stderr.on('data',data=>console.error(data.toString()))
function nextEvent(request,timeout=5000){
  let timer
  const limit=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Test timeout')),timeout)})
  return Promise.race([request,limit]).finally(()=>clearTimeout(timer))
}
async function connect(base=local){
  const origin=new URL(base).origin
  const socket=new WebSocket(origin.replace('http:','ws:')+'/socket',{origin})
  connections.push(socket)
  const queue=[]
  socket.on('message',data=>queue.push(JSON.parse(data)))
  await nextEvent(once(socket,'open'))
  return {
    socket,queue,
    send:(type,options={})=>socket.send(JSON.stringify({type,...options})),
    receive:async(type,predicate=()=>true)=>{
      for(let n=0;n<500;n++){
        const i=queue.findIndex(x=>x.type===type&&predicate(x))
        if(i!==-1)return queue.splice(i,1)[0]
        await wait(6)
      }
      throw Error('Missing '+type+'; queued events: '+JSON.stringify(queue))
    },
    close:async()=>{socket.close();await nextEvent(once(socket,'close'))},
    clear:()=>{queue.length=0}
  }
}
try{
  await nextEvent(once(server.stdout,'data'))
  const info=await (await fetch(local+'/lan-info')).json()
  assert.ok(Array.isArray(info.urls))
  assert.equal((await fetch(local+'/?qa=1',{method:'HEAD'})).status,200)
  assert.equal((await fetch(local+'/lan.cjs')).status,404)
  assert.equal((await fetch(local+'/pose/live.js')).status,404)
  const privateAddress=info.urls[0]||local
  if(info.urls.length){
    const parsed=new URL(privateAddress)
    assert.match(parsed.hostname,/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/)
    assert.equal((await fetch(privateAddress,{method:'HEAD'})).status,200)
    const html=await fetch(privateAddress)
    assert.equal(html.status,200)
    assert.ok((await html.text()).includes('window.PARK_DATA='))
  }
  console.log(info.urls.length?'Private IPv4 host served the game':'No private adapter, loopback verification only')
  const a=await connect(), b=await connect(privateAddress), c=await connect(privateAddress), d=await connect(privateAddress), e=await connect()
  a.send('create',{name:'阿雪'})
  const {code,id,epoch}=await a.receive('welcome')
  assert.match(code,/^\d{6}$/)
  assert.equal(id,0)
  const room=await a.receive('room')
  assert.equal(room.epoch,epoch)
  assert.equal(room.host,id)
  assert.deepEqual(room.members,[{id,name:'阿雪'}])
  a.send('ping',{at:212})
  assert.equal((await a.receive('pong')).at,212)
  a.send('invite',{game:0})
  const invite=(await a.receive('room')).race
  const key=invite.key
  assert.deepEqual(invite.ready,[0])
  a.send('start',{key})
  await a.receive('error')
  const state=[1,2,3,4,5,6,-1]
  a.send('state',{state})
  a.send('flake',{index:3})
  const snow=await a.receive('room')
  assert.deepEqual(snow.flakes,[3])
  for(const [slot,client] of [b,c,d].entries()){
    client.send('join',{name:'游客'+(slot+1),code})
    const welcome=await client.receive('welcome')
    assert.equal(welcome.id,slot+1)
    assert.equal(welcome.epoch,epoch)
    const list=await client.receive('room')
    assert.deepEqual(list.flakes,[3])
    assert.equal(list.members.length,slot+2)
    assert.deepEqual((await client.receive('state')).state,state)
  }
  await a.receive('room',m=>m.members.length===4)
  e.send('join',{name:'游客5',code})
  assert.match((await e.receive('error')).message,/已满/)
  e.send('create',{name:'游客5'})
  const second=await e.receive('welcome')
  assert.notEqual(second.code,code)
  assert.deepEqual((await e.receive('room')).flakes,[])
  b.send('state',{state:[5,1,2]})
  for(const client of [a,c,d])assert.equal((await client.receive('state')).id,1)
  assert.equal(e.queue.length,0)
  console.log('Four players, full-room rejection, independent second room and cached live state passed')
  c.send('start',{key})
  await c.receive('error')
  c.send('ready',{key:'invalid'})
  await c.receive('error')
  c.send('cancel',{key})
  await c.receive('error')
  for(const client of [b,c,d])client.send('ready',{key})
  await a.receive('room',m=>m.race.ready.length===4)
  a.send('start',{key})
  const run=await a.receive('room',m=>m.race.phase==='running')
  assert.ok(run.race.start-run.now>=3980&&run.race.start-run.now<=4000)
  d.send('finish',{key,score:1})
  await d.receive('error')
  await b.close()
  const dnf=await a.receive('room',m=>m.members.length===3&&m.race.phase==='running')
  assert.deepEqual(dnf.race.results,[{id:1,name:'游客1',score:null}])
  const f=await connect(privateAddress)
  f.send('join',{name:'补位',code})
  assert.equal((await f.receive('welcome')).id,1)
  await wait(Math.max(0,run.race.start-Date.now()+10))
  f.send('finish',{key,score:3})
  await f.receive('error')
  a.send('finish',{key,score:37.9})
  c.send('withdraw',{key})
  d.send('finish',{key,score:46})
  const done=(await a.receive('room',m=>m.race.phase==='done')).race
  assert.deepEqual(done.results.sort((x,y)=>x.id-y.id).map(x=>x.score),[37.9,null,null,46])
  console.log('Countdown, result verification, DNFs and safe slot reuse passed')
  d.send('invite',{game:7})
  const next=(await a.receive('room',m=>m.race.game===7)).race
  assert.equal(next.leader,3)
  assert.notEqual(next.key,key)
  c.send('ready',{key:next.key})
  await a.receive('room',m=>m.race.game===7&&m.race.ready.length===2)
  await d.close()
  const promote=await a.receive('room',m=>m.race.game===7&&m.race.leader===2)
  assert.deepEqual(promote.race.ready,[2])
  a.send('cancel',{key:next.key})
  await a.receive('room',m=>!m.race)
  await a.close()
  const host=await c.receive('room',m=>!m.race&&m.host===2)
  assert.equal(host.members.length,2)
  await c.close()
  await f.close()
  const last=await connect()
  last.send('join',{code,name:'重进测试'})
  assert.match((await last.receive('error')).message,/不存在/)
  assert.equal(e.queue.length,0)
  console.log('Invite handoff, host handoff and room teardown passed')
}finally{
  for(const s of connections)if(s.readyState===WebSocket.OPEN)s.terminate()
  server.kill()
}
