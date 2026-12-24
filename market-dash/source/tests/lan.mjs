// Exercise the packaged room authority through its public HTTP and WebSocket protocols.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises'
import {createServer} from 'node:net'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {WebSocket} from 'ws'
import {fresh,stock} from '../src/sim.js'

const folder=await mkdtemp(join(tmpdir(),'market-lan-'))
const sockets=new Set()
let server,origin,log=''
async function until(get,description){
 const limit=Date.now()+6000
 while(Date.now()<limit&&server.exitCode===null){
  const value=get()
  if(value)return value
  await sleep(10)
 }
 throw Error('Timed out waiting for '+description+'\n'+log)
}
async function boot(){
 const entry=fileURLToPath(new URL('../src/host.js',import.meta.url))
 const outfile=join(folder,'host.cjs')
 await build({entryPoints:[entry],outfile,bundle:true,platform:'node',format:'cjs',external:['bufferutil','utf-8-validate']})
 await mkdir(join(folder,'web'))
 await writeFile(join(folder,'web','index.html'),'room fixture')
 const probe=createServer()
 probe.listen(0,'127.0.0.1')
 await once(probe,'listening')
 const port=probe.address().port
 await new Promise(resolve=>probe.close(resolve))
 origin='http://127.0.0.1:'+port
 server=spawn(process.execPath,[outfile],{cwd:folder,env:{...process.env,PORT:String(port)}})
 for(const stream of [server.stdout,server.stderr])stream.on('data',s=>{log+=s})
 await until(()=>log.includes(origin),'room server')
 assert.equal(await (await fetch(origin+'/market-health')).text(),'market-day-lan-v1')
 assert.equal(await (await fetch(origin+'/?room=123456')).text(),'room fixture')
 assert.equal((await fetch(origin+'/host.cjs')).status,404)
}

async function client(name){
 const ws=new WebSocket(origin.replace('http:','ws:')+'/room',{origin})
 sockets.add(ws)
 const queue=[]
 let seq=0
 ws.on('message',data=>queue.push(JSON.parse(data)))
 await once(ws,'open')
 function send(t,fields={}){
  const msg=JSON.stringify({t,seq:++seq,...fields})
  ws.send(msg)
  return msg
 }
 // Consume in arrival order, discarding packets before each assertion.
 function next(type,match=()=>true){
  return until(()=>{
   while(queue.length){
    const packet=queue.shift()
    if(packet.t===type&&match(packet))return packet
    if(packet.t==='error'||packet.t==='closed')throw Error(name+': '+packet.message)
   }
  },name+' '+type+' '+match)
 }
 return {ws,queue,send,next,
  lobby:match=>next('lobby',match),
  snap:async match=>(await next('snap',m=>match(m.data))).data,
  reject:async (type,fields,pattern)=>{
   send(type,fields)
   assert.match((await next('error')).message,pattern)
  }}
}

try{
 await boot()
 const host=await client('店长')
 host.send('create',{name:'店长',plan:fresh()})
 const owner=await host.next('seat'),code=owner.code
 assert.match(code,/^\d{6}$/)
 assert.ok(owner.host&&owner.token)
 host.send('watch')
 const initial=await host.lobby(m=>m.members[0].index===-1)
 async function joinRoom(name){
  const c=await client(name)
  c.send('join',{name,code})
  c.seat=await c.next('seat')
  assert.equal(c.seat.host,false)
  assert.ok(c.seat.token&&c.seat.token!==owner.token)
  return c
 }
 const buyer=await joinRoom('小雪'),clerk=await joinRoom('小林'),till=await joinRoom('小李')
 const full=await host.lobby(m=>m.members.length===4)
 assert.deepEqual(full.members.map(p=>p.index),[-1,0,1,2])
 assert.ok(full.members.every(p=>!p.token))
 await buyer.reject('plan',{plan:fresh()},/仅房主/)
 await buyer.reject('start',{},/仅房主/)
 await buyer.reject('watch',{},/房主/)
 await buyer.reject('remove',{id:till.seat.id},/仅房主/)
 await buyer.reject('profile',{key:'job',value:'manager'},/身份/)
 clerk.send('profile',{key:'job',value:'stock'})
 till.send('profile',{key:'job',value:'cashier'})
 await host.lobby(m=>m.members[2].profile.job==='stock'&&m.members[3].profile.job==='cashier')
 for(const job of ['stock','cashier'])await buyer.reject('profile',{key:'job',value:job},/岗位/)
 const guests=[buyer,clerk,till]
 const ready=async rev=>{
  for(const c of guests)c.send('ready',{ready:true,rev})
  return host.lobby(m=>m.rev===rev&&m.members.slice(1).every(p=>p.ready))
 }
 await ready(initial.rev)
 const slots=Array(12).fill(null)
 slots[9]=stock('apple',5.8,3.9,60)
 slots[10]=stock('orange')
 const plan={theme:'spring',queues:false,floors:[{name:'年货',slots}],
  mission:{mode:'limit',budget:4,kinds:1,list:[{id:'apple',qty:1,max:4}]}}
 host.send('plan',{plan})
 const updated=await host.lobby(m=>m.rev>initial.rev)
 assert.deepEqual(updated.plan,plan)
 assert.ok(updated.members.every(p=>!p.ready))
 await host.reject('start',{},/准备/)
 await buyer.reject('ready',{ready:true,rev:initial.rev},/更新/)
 await ready(updated.rev)
 const change=buyer.send('profile',{key:'id',value:'student'})
 await host.lobby(m=>m.members[1].profile.id==='student'&&!m.members[1].ready)
 buyer.send('ready',{rev:updated.rev,ready:true})
 // A replay must not revoke readiness. A following name change acknowledges both packets.
 buyer.ws.send(change)
 buyer.send('name',{name:'小雪同学'})
 const replayed=await host.lobby(m=>m.members[1].name==='小雪同学')
 assert.equal(replayed.members[1].ready,true)
 host.send('start')
 const started=await host.next('play'),round=started.round
 assert.equal(started.index,-1)
 assert.deepEqual(started.setup.map(v=>v.job),['shopper','stock','cashier'])
 for(const [i,c] of guests.entries()){
  const play=await c.next('play')
  assert.equal(play.index,i)
  assert.equal(play.round,round)
  assert.deepEqual(play.plan,plan)
 }
 await clerk.reject('back',{},/仅房主/)
 const extra=await client('迟到玩家')
 await extra.reject('join',{code},/已经开始/)
 await extra.reject('resume',{code,token:'invalid'},/失效/)
 console.log('LAN authority, unique roles, task changes, ready state, replay and admission passed')

 const act=(c,action,arg)=>c.send('act',{round,action,arg})
 const walk=(c,index)=>c.send('walk',{round,target:{floor:0,index}})
 // A spectator, a stale round and a cashier targeting another seat must not move the buyer.
 walk(host,0)
 buyer.send('walk',{round:round-1,target:{floor:0,index:0}})
 till.send('walk',{round,index:0,target:{floor:0,index:0}})
 const idle=await host.snap(d=>d.time>.2)
 assert.equal(idle.players[0].auto,null)
 assert.equal(idle.players[0].x,started.data.players[0].x)
 assert.equal(idle.players[0].bag.length,0)
 assert.ok(idle.wander[0].length)
 walk(buyer,0)
 walk(clerk,1)
 act(till,'use')
 const picked=await host.snap(d=>d.players[0].bag.length&&d.players[1].adjust&&d.players[2].actions)
 assert.equal(picked.players[0].bag[0].paid,3.9)
 assert.equal(picked.players[0].finish,0)
 assert.equal(picked.done,false)
 assert.equal(picked.shelves[2].type,'double')
 act(clerk,'next')
 act(clerk,'use')
 const priced=await host.snap(d=>d.players[1].actions===1)
 assert.equal(priced.shelves[1][1].price,7.5)
 assert.equal(priced.players[1].bag.length,0)
 assert.equal(priced.players[2].bag.length,0)

 // Two missing devices let us compare frozen time across independent reconnects.
 till.ws.terminate()
 await host.next('status',m=>m.missing.includes('小李'))
 clerk.ws.terminate()
 await host.next('status',m=>m.missing.length===2)
 const reconnect=async old=>{
  const c=await client('重连')
  c.send('resume',{code,token:old.seat.token})
  const seat=await c.next('seat')
  assert.equal(seat.id,old.seat.id)
  const play=await c.next('play')
  assert.equal(play.round,round)
  return play
 }
 const first=await reconnect(till)
 assert.equal(first.index,2)
 await host.next('status',m=>m.missing.length===1)
 act(buyer,'undo')
 await sleep(220)
 assert.equal(host.queue.some(m=>m.t==='snap'),false)
 const second=await reconnect(clerk)
 assert.equal(second.index,1)
 assert.equal(second.data.time,first.data.time)
 assert.deepEqual(second.data.players,first.data.players)
 await host.next('status',m=>!m.missing.length)
 const resumed=await host.snap(d=>d.time>second.data.time&&d.players[0].cd<=0)
 assert.deepEqual(resumed.players[0].bag,picked.players[0].bag)
 console.log('Live pickup, stock repricing, disconnect pause and seat recovery passed')

 act(buyer,'desk',0)
 const arrived=await host.snap(d=>d.players[0].msg?.includes('已到收银台'))
 assert.equal(arrived.players[0].finish,0)
 act(buyer,'use')
 const audited=await host.snap(d=>d.players[0].audit)
 assert.equal(audited.players[0].audit.extra,3.9)
 assert.equal(audited.done,false)
 act(buyer,'verify',0)
 const fixed=await host.snap(d=>d.players[0].reviewed!=null&&d.players[0].cd<=0)
 assert.equal(fixed.players[0].audit,null)
 assert.equal(fixed.players[0].finish,0)
 act(buyer,'use')
 const won=await host.snap(d=>d.done)
 assert.ok(won.players[0].finish>0)
 assert.deepEqual(won.players[0].bag,picked.players[0].bag)
 assert.equal(won.players[0].counter,2)
 assert.ok(won.events.some(e=>e.type==='pay'&&e.p===0))
 assert.deepEqual(await buyer.snap(d=>d.done),won)
 host.send('back')
 const back=await host.lobby(m=>m.rev>updated.rev)
 assert.ok(back.members.every(p=>!p.ready&&p.online))
 const fourth=await joinRoom('小王')
 await host.lobby(m=>m.members.length===5)
 await extra.reject('join',{code},/席位已满/)
 await host.reject('watch',{},/席位已满/)
 host.send('remove',{id:fourth.seat.id})
 await fourth.next('closed')
 await extra.reject('resume',{code,token:fourth.seat.token},/失效/)
 host.send('leave')
 assert.match((await buyer.next('closed')).message,/解散/)
 console.log('Physical delivery, double scan audit, confirmed payment and return to lobby passed')
}finally{
 for(const ws of sockets)ws.terminate()
 if(server&&server.exitCode===null&&server.signalCode===null){
  const stopped=once(server,'exit')
  server.kill()
  await stopped
 }
 await rm(folder,{recursive:true,force:true})
}
