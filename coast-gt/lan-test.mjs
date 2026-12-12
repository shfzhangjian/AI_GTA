import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createLanServer} from './lan-server.mjs'

const server=createLanServer()
server.listen(0,'127.0.0.1')
await once(server,'listening')
const base='http://127.0.0.1:'+server.address().port+'/api/lan/'
const streams=[]
const deadline=Date.now()+16000
async function post(path,data,status=200){
 const res=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const json=await res.json()
 assert.equal(res.status,status,JSON.stringify(json))
 return json
}
const action=(player,name,data={},status)=>post('action',{code:player.code,player:player.player,token:player.token,action:name,...data},status)
async function events(player){
 const controller=new AbortController();streams.push(controller)
 const res=await fetch(base+'events?'+new URLSearchParams({code:player.code,player:player.player,token:player.token}),{signal:controller.signal})
 assert.equal(res.status,200)
 const reader=res.body.getReader(),decoder=new TextDecoder()
 let buffer=''
 return async function until(name,condition){
  while(Date.now()<deadline){
   const split=buffer.indexOf('\n\n')
   if(split<0){
    const next=await reader.read()
    assert(!next.done,'stream disconnected')
    buffer+=decoder.decode(next.value,{stream:true})
    continue
   }
   const chunk=buffer.slice(0,split);buffer=buffer.slice(split+2)
   if(!chunk.startsWith('event: '+name+'\n'))continue
   const value=JSON.parse(chunk.split('\ndata: ')[1])
   if(condition(value))return value
  }
  assert.fail('Timeout waiting for '+name)
 }
}
const timeout=setTimeout(()=>{for(const stream of streams)stream.abort()},16000)
try{
 const host=await post('create',{name:'房主',track:'city',laps:2,model:'su7-ultra'})
 const waitHost=await events(host)
 await waitHost('room',value=>value.players[0].connected)
 const guest=await post('join',{code:host.code,name:'车手二',model:'001-fr',build:{engine:'race'}})
 const waitGuest=await events(guest)
 await waitGuest('room',value=>value.players.length===2&&value.players.every(p=>p.connected))
 await action(guest,'configure',{track:'metro',weather:'fog'},409)
 await action(host,'start',{},409)
 await action(guest,'ready',{ready:true})
 await action(host,'configure',{track:'bridge',laps:1,weather:'rain'})
 await waitHost('room',value=>value.track==='bridge')
 await action(host,'configure',{track:'tunnel',laps:1,weather:'rain'})
 await action(host,'start',{token:'incorrect'},404)
 await action(host,'start')
 const lobby=await waitHost('room',value=>value.phase==='race')
 assert.equal(lobby.track,'tunnel');assert.equal(lobby.laps,1);assert.equal(lobby.weather,'rain');assert.equal(lobby.match.grid[1].build.engine,'race')
 assert.equal(lobby.match.grid[0].model,'su7-ultra')
 assert.equal(lobby.match.grid[1].model,'001-fr')
 await post('join',{code:host.code},409)
 const match=lobby.match.id
 await action(host,'loaded',{match})
 await action(guest,'loaded',{match})
 const rain=await waitGuest('snapshot',value=>value.phase==='run')
 assert.equal(rain.weather.id,'rain');assert(rain.weather.wet>.90)
 const go=setInterval(()=>{
  action(host,'input',{up:true,boost:true}).catch(()=>{})
  action(guest,'input',{up:true}).catch(()=>{})
 },90)
 try{
  const packet=await waitHost('snapshot',value=>value.cars.every(c=>c.v>10)&&value.cars[0].boost>0)
  assert.deepEqual(packet.weather,rain.weather)
  assert(packet.cars[0].nitro<.64)
  assert(packet.cars.every(c=>c.gear===1&&c.shift===0))
 }finally{clearInterval(go)}
 await action(guest,'leave')
 const retired=await waitHost('snapshot',value=>value.cars[1].retired)
 assert.equal(retired.cars.length,2)
 await action(host,'leave')
 const empty=await post('create',{track:'city'})
 const capacity=[]
 for(let i=1;i<6;i++)capacity.push(await post('join',{code:empty.code}))
 await post('join',{code:empty.code},409)
 for(const player of capacity)await action(player,'leave')
 await action(empty,'leave')
 console.log('LAN room permissions, capacity, ready state, two-player physics, nitro and retirement passed')
}finally{
 clearTimeout(timeout)
 for(const stream of streams)stream.abort()
 await new Promise(resolve=>server.close(resolve))
}
