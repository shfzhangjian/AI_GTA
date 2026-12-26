const assert=require('node:assert/strict')
const {once}=require('node:events')
const create=require('./server.cjs')
const WS=require('ws')
require('./game/world.js')
require('./game/battle.js')
require('./test-armor.cjs')
const {Battle,world,maps,ships,clamp}=Raid
function patrol(map,ship,n){
 const b=new Battle(map,Array.from({length:n},(_,i)=>({id:i+1,ship:(ship+i)%3,name:'P'+i})))
 for(let t=0;t<60*140&&!b.end;t++){
  for(let p of b.players){
   const pos=b.truck.x+80+(p.id-1)*45
   const x=clamp((pos-p.x)/65,-1,1),y=clamp((b.road(pos)-p.y-30+(p.id-1)*22)/65,-1,1)
   b.inputs[p.id]={mod:1,fire:true,alt:true,x,y,heal:b.truck.hp<315,strike:b.stage===3}
  }
  b.tick(1/60)
 }
 assert.equal(b.end,'win',maps[map].name+' '+ships[ship].name+' crew '+n)
 assert.equal(b.boss,'down')
 assert.ok(b.land.build.slice(0,3).every(o=>o.hp===0))
 assert.ok(b.players.every(p=>p.up[0]===2))
 assert.ok(JSON.stringify(b.snapshot()).length<63000)
 console.log('PASS',maps[map].name,ships[ship].name,n+'p',Math.round(b.t)+'s',b.kills+' kills')
}
for(let map=0;map<3;map++){
 const a=world(map)
 assert.deepEqual(world(map),a)
 assert.ok(a.build.length>320)
 assert.ok(a.build.some(b=>b.kind===['crane','refinery','relay'][map]))
 console.log(a.m.name,a.build.length+' destructibles')
 for(let ship=0;ship<3;ship++)patrol(map,ship,1)
 patrol(map,0,4)
}
const lost=new Battle(0,[{id:1,ship:0}])
for(let i=0;i<8000&&!lost.end;i++)lost.tick(1/60)
assert.equal(lost.end,'loss')
const b=new Battle(1,[{id:1,ship:1}])
let p=b.players[0]
p.inv=0;b.hit(p,999);assert.ok(p.dead)
for(let i=0;i<305;i++)b.tick(1/60)
assert.equal(p.hp,p.max)
const oil=b.land.build.find(o=>o.kind==='oil'&&o.hp)
const before=b.land.build.filter(o=>o.hp).length
b.damage(oil,1000,1)
assert.ok(b.land.build.filter(o=>o.hp).length<before-1)
console.log('PASS loss, respawn, chain reaction')
async function multiplayer(){
 const server=create();server.listen(0,'127.0.0.1');await once(server,'listening')
 const address='127.0.0.1:'+server.address().port
 const clients=[]
 async function add(){
  let ws=new WS('ws://'+address+'/room')
  clients.push(ws)
  ws.post=(type,msg)=>ws.send(JSON.stringify({type,...msg}))
  ws.wait=(type,where=()=>true)=>new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('Timeout: '+type)),2600)
   function onData(data){
    const m=JSON.parse(data)
    if(m.type===type&&where(m)){clearTimeout(timeout);ws.off('message',onData);resolve(m)}
   }
   ws.on('message',onData)
  })
  await once(ws,'open');return ws
 }
 try{
  assert.equal((await fetch('http://'+address+'/')).status,200)
  assert.equal((await fetch('http://'+address+'/server.cjs')).status,404)
  const a=await add();a.post('create',{name:'host',map:1})
  let {code,owner}=await a.wait('room')
  const guest=await add();guest.post('join',{code,name:'guest'})
  const {me}=await guest.wait('room')
  const full=a.wait('room',r=>r.people.length===4)
  for(let i=0;i<2;i++){let c=await add();c.post('join',{code});await c.wait('room')}
  await full
  const fifth=await add();fifth.post('join',{code});assert.match((await fifth.wait('error')).msg,/已满/)
  guest.post('pick',{map:2,ship:1});const r=await guest.wait('room',r=>r.people[1].ship===1)
  assert.equal(r.map,1)
  a.post('start')
  const started=await guest.wait('room',r=>r.running);assert.equal(started.round,1)
  guest.post('relay',{to:owner,body:{input:{fire:true}}})
  const input=await a.wait('relay')
  assert.equal(input.from,me);assert.ok(input.body.input.fire)
  a.post('lobby');await guest.wait('room',r=>!r.running)
  a.post('pick',{map:8});await guest.wait('room',r=>r.map===8)
  a.close();await guest.wait('closed')
  console.log('PASS HTTP root, room capacity, permissions, relay, return and disband')
 }finally{
  for(let c of clients)c.terminate()
  server.close()
 }
}
multiplayer().catch(e=>{console.error(e);process.exitCode=1})
