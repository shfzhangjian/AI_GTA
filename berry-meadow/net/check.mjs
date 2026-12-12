// node net/check.mjs runs real WebSocket clients against a temporary local server.
// Use --quick to skip only the final 35-second match and its payouts.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {createServer} from 'node:net'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {setTimeout as delay} from 'node:timers/promises'
import WebSocket from 'ws'
import {S,switchMap} from '../src/store.js'
import {maps} from '../src/layout.mjs'
import {landscape} from './checks.mjs'

const host='127.0.0.1',probe=createServer()
probe.listen(0,host)
await once(probe,'listening')
const port=probe.address().port
await new Promise(resolve=>probe.close(resolve))
const dir=mkdtempSync(join(tmpdir(),'berry-net-check-'))
const base='http://'+host+':'+port
const sockets=new Set(),nonce=()=>randomBytes(16).toString('hex')
let server
async function boot(){
 const child=spawn(process.execPath,[fileURLToPath(new URL('./server.mjs',import.meta.url))],{
  env:{...process.env,ISLAND_DATA:dir,HOST:host,PORT:String(port)},stdio:['ignore','pipe','inherit']
 })
 server=child
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(new Error('Server startup timed out')),8000)
  child.once('error',reject)
  child.once('exit',code=>{clearTimeout(timer);reject(new Error('Server exited early: '+code))})
  child.stdout.once('data',()=>{clearTimeout(timer);resolve()})
 })
 const res=await fetch(base)
 assert.equal(res.status,200)
 assert.match(await res.text(),/莓莓小农场/)
}
async function halt(){
 for(const ws of sockets)ws.terminate()
 if(!server||server.exitCode!==null||server.signalCode)return
 const stopped=once(server,'exit')
 server.kill()
 await stopped
 server=null
}
process.on('exit',()=>{if(server&&!server.killed)server.kill()})

const mapsToTest=[...Object.keys(maps),...Object.keys(maps).map(k=>k+'-free')]
const homes=mapsToTest.map(current=>{
 switchMap(current)
 // These extra private fields must be stripped before other players see the island.
 return {...landscape(S),coins:S.coins,bag:{carrot:32},privateNote:'private'}
})
function profile(name,i){
 return {name,token:randomBytes(32).toString('hex'),home:homes[i]}
}
const A=profile('草莓',0),B=profile('小橘',1),C=profile('青豆',2)
async function client(user,code,denied=false){
 const ws=new WebSocket(base.replace('http','ws')+'/islands',{origin:base})
 sockets.add(ws)
 const inbox=[]
 let fault
 ws.on('message',raw=>inbox.push(JSON.parse(raw.toString())))
 ws.on('close',()=>sockets.delete(ws))
 ws.on('error',err=>{fault=err})
 await once(ws,'open')
 const send=(type,args={})=>ws.send(JSON.stringify({type,...args}))
 async function wait(type,predicate=()=>true,ms=4000){
  const until=Date.now()+ms
  while(Date.now()<until){
   while(inbox.length){
    const m=inbox.shift()
    if(m.type===type&&predicate(m))return m
    if(m.type==='error')throw new Error(user.name+' '+m.action+' '+m.msg)
   }
   if(fault)throw fault
   assert.notEqual(ws.readyState,WebSocket.CLOSED,user.name+' disconnected before '+type)
   await delay(8)
  }
  throw new Error(user.name+' timed out waiting for '+type)
 }
 send('join',{...user,code})
 if(denied){
  assert.equal((await wait('error')).action,'join')
  ws.terminate();return
 }
 const {id,inventory,code:room}=await wait('welcome')
 assert.match(room,/^[A-Z2-9]{8}$/)
 if(code)assert.equal(room,code)
 const error=async(type,args)=>{
  send(type,args);assert.equal((await wait('error')).action,type)
 }
 return {id,code:room,inventory,ws,send,wait,error}
}
async function trade(a,b){
 a.send('invite',{to:b.id})
 await b.wait('invited',m=>m.from===a.id)
 b.send('answer',{to:a.id,accept:true})
 const [one,two]=await Promise.all([a.wait('trade'),b.wait('trade')])
 assert.equal(one.trade.id,two.trade.id)
 assert.deepEqual(one.trade.ready,{})
 return one.trade.id
}
async function start(kind,...clients){
 const [lead,other]=clients
 lead.send('queue',{kind})
 await lead.wait('lobby',m=>m.queue?.ids.length===1)
 await lead.error('start')
 await other.error('queue',{kind:kind==='fruit'?'pairs':'fruit'})
 for(const c of clients.slice(1))c.send('queue',{kind})
 await lead.wait('lobby',m=>m.queue?.ids.length===clients.length)
 await other.error('start')
 lead.send('start')
 const games=await Promise.all(clients.map(c=>c.wait('round')))
 for(const g of games){
  assert.equal(g.state.kind,kind)
  assert.equal(g.state.time,-3000)
  assert.deepEqual(g.players.map(p=>p.id).sort(),clients.map(c=>c.id).sort())
  assert.deepEqual(g.state,games[0].state)
 }
}
async function check(){
 await boot()
 const a=await client(A),code=a.code
 await client(A,code,true)
 await client(B,'INVALID',true)
 await client({...B,name:A.name},code,true)
 const b=await client(B,code)
 let c=await client(C,code)
 const lobby=await a.wait('lobby',m=>m.players.length===3)
 assert.equal(lobby.host,a.id)
 assert.equal(new Set(lobby.players.map(p=>p.color)).size,3)
 assert.ok(lobby.players.every(p=>p.id===p.at&&!p.token&&!p.inventory))
 await c.error('kick',{to:b.id})
 await c.error('visit',{to:'unknown'})
 await c.error('answer',{to:a.id,accept:true})
 const outsider=await client(profile('岛外',0))
 await outsider.error('visit',{to:a.id})
 await outsider.error('invite',{to:b.id})
 outsider.ws.terminate()

 a.send('visit',{to:b.id})
 assert.deepEqual((await a.wait('island')).scene,landscape(B.home))
 await a.error('scene',{home:A.home})
 for(const home of homes){
  b.send('scene',{home})
  const island=await a.wait('island')
  assert.equal(island.owner,b.id)
  assert.deepEqual(island.scene,landscape(home))
 }
 await b.error('scene',{home:{...B.home,scenery:[['unknown',1,2,0,1]]}})
 b.send('move',{x:1,z:3,a:.3})
 a.send('move',{x:2,z:-1,a:.1})
 assert.equal((await a.wait('people',m=>m.visitors.length===1)).visitors[0].x,1)
 assert.equal((await b.wait('people',m=>m.visitors.length===1)).visitors[0].z,-1)
 assert.deepEqual((await c.wait('people')).visitors,[])
 await b.error('chat',{text:'https://example.com'})
 b.send('chat',{text:'一起  摘草莓！'})
 for(const p of [a,b,c]){
  const chat=await p.wait('chat')
  assert.equal(chat.text,'一起 摘草莓!')
  assert.equal(chat.from,b.id)
 }
 await b.error('chat',{text:'再发一条'})
 a.send('visit',{to:a.id})
 assert.deepEqual(await a.wait('island'),{type:'island',owner:a.id,scene:null})
 assert.deepEqual((await b.wait('people',m=>!m.visitors.length)).visitors,[])
 console.log('Room permissions, six island layouts, live movement and chat passed')

 const put={nonce:nonce(),kind:'carrot',delta:2}
 const take={nonce:nonce(),kind:'carrot',delta:-1}
 for(const [parcel,total] of [[put,5],[put,5],[take,4],[take,4]]){
  a.send('parcel',parcel)
  const posted=await a.wait('posted')
  assert.equal(posted.nonce,parcel.nonce)
  assert.equal(posted.inventory.bag.carrot,total)
 }
 await a.error('parcel',{...put,delta:3})
 await a.error('parcel',{...take,nonce:nonce(),delta:-99})
 const id=await trade(a,b)
 await a.error('visit',{to:b.id})
 await b.error('parcel',{...put,nonce:nonce()})
 await a.error('offer',{id,offer:{bag:{carrot:5},coins:0}})
 await a.error('confirm',{id,revision:0})
 a.send('offer',{id,offer:{coins:0,bag:{carrot:2}}})
 await b.wait('trade',m=>m.trade.revision===1)
 b.send('offer',{id,offer:{coins:10,bag:{pumpkin:1}}})
 await a.wait('trade',m=>m.trade.revision===2)
 a.send('confirm',{id,revision:2})
 await b.wait('trade',m=>m.trade.ready[a.id])
 b.send('offer',{id,offer:{coins:7,bag:{pumpkin:1}}})
 const revised=(await a.wait('trade',m=>m.trade.revision===3)).trade
 assert.deepEqual(revised.ready,{})
 await a.error('confirm',{id,revision:2})
 b.send('confirm',{id,revision:3})
 const pending=await a.wait('trade',m=>m.trade.ready[b.id])
 assert.ok(!pending.trade.ready[a.id])
 a.send('confirm',{id,revision:3})
 const [ta,tb]=await Promise.all([a.wait('tradeEnd'),b.wait('tradeEnd')])
 assert.ok(ta.success&&tb.success)
 assert.deepEqual([ta.inventory.coins,ta.inventory.bag.carrot,ta.inventory.bag.pumpkin],[67,2,2])
 assert.deepEqual([tb.inventory.coins,tb.inventory.bag.carrot,tb.inventory.bag.pumpkin],[53,5,0])
 await a.error('confirm',{id,revision:3})
 const canceled=await trade(b,c)
 c.send('offer',{id:canceled,offer:{coins:5,bag:{}}})
 await b.wait('trade',m=>m.trade.revision===1)
 b.send('cancelTrade',{id:canceled})
 assert.equal((await b.wait('tradeEnd')).success,false)
 assert.deepEqual((await c.wait('tradeEnd')).inventory,c.inventory)
 b.send('visit',{to:c.id})
 await b.wait('island',m=>m.owner===c.id)
 const rolled=await trade(c,b)
 b.send('offer',{id:rolled,offer:{coins:20,bag:{}}})
 await c.wait('trade',m=>m.trade.revision===1)
 b.send('confirm',{id:rolled,revision:1})
 await c.wait('trade',m=>m.trade.ready[b.id])
 c.ws.terminate()
 const canceledByDisconnect=await b.wait('tradeEnd')
 assert.equal(canceledByDisconnect.success,false)
 assert.deepEqual(canceledByDisconnect.inventory,tb.inventory)
 assert.equal((await b.wait('island')).owner,b.id)
 const returned=await client(C,code)
 assert.deepEqual(returned.inventory,c.inventory)
 assert.equal(returned.id,c.id)
 c=returned
 console.log('Idempotent parcel transfers, changed offers, atomic trades and rollback passed')

 await start('pairs',a,b,c)
 await b.error('visit',{to:a.id})
 c.send('leaveGame')
 await c.wait('roundEnd')
 const active=await a.wait('frame',m=>m.state.time>=0,6000)
 assert.equal(active.state.cards.length,12)
 a.send('input',{data:{card:1}})
 const opened=await b.wait('frame',m=>m.state.open[a.id].includes(1))
 assert.ok(opened.state.cards[1]>=0)
 b.ws.terminate()
 assert.ok((await a.wait('roundEnd')).msg)
 console.log('Team permissions, shared pair reveal, exit and disconnect passed')

 let balance=ta.inventory.coins
 if(!process.argv.includes('--quick')){
  await start('fruit',a,c)
  let last=-1
  for(;;){
   const {state}=await a.wait('frame')
   if(state.time<0)continue
   const drop=state.drops[0]
   if(drop&&last!==drop[0]){
    last=drop[0]
    a.send('input',{data:{x:drop[1]}})
   }
   if(state.time>state.duration-500)break
  }
  const [one,two]=await Promise.all([a.wait('roundEnd'),c.wait('roundEnd')])
  assert.deepEqual(one.results,two.results)
  const result=one.results.find(p=>p.id===a.id)
  assert.ok(result.score>0&&result.prize>0)
  balance+=result.prize
  assert.equal(one.inventory.coins,balance)
  console.log('Full real-time fruit round and payouts passed')
 }
 a.send('kick',{to:c.id})
 await c.wait('removed')
 await client(C,code,true)
 await halt()
 await boot()
 const restored=await client(A,code)
 assert.equal(restored.id,a.id)
 assert.equal(restored.inventory.coins,balance)
 restored.send('parcel',take)
 assert.equal((await restored.wait('posted')).inventory.bag.carrot,2)
 await client(C,code,true)
 console.log('Restart, identities, saved balance, parcel replay and room ban passed')
}
try{await check()}finally{
 await halt()
 rmSync(dir,{recursive:true,force:true})
}
