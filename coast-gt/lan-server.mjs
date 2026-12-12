import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {randomBytes,randomInt} from 'node:crypto'
import {networkInterfaces} from 'node:os'
import {pathToFileURL} from 'node:url'
import {multiplayerRace,order,recover,tick} from './physics.js'
import {tracks} from './tracks.js'
import {weatherMode} from './weather.js'
import {carById,carSpec,normalizeBuild} from './garage.js'

const idle=Object.freeze({up:false,down:false,turn:0,hand:false,boost:false,assist:true})
const playerLimit=6,roomLimit=24,grace=12000,step=.01,snapshotEvery=50
const codeAlphabet='23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const securityHeaders={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-store'}
const gamePage=new URL('./dist/index.html',import.meta.url)
const isTrack=id=>tracks.some(track=>track.id===id)
function lanAddresses(){
 const interfaces=networkInterfaces()
 return ['en0','en1','eth0',...Object.keys(interfaces)].flatMap(name=>interfaces[name]??[])
  .filter(info=>info.family==='IPv4'&&!info.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(info.address))
  .map(info=>info.address).filter((address,index,all)=>all.indexOf(address)===index)
}
const event=(type,data)=>'event: '+type+'\ndata: '+JSON.stringify(data)+'\n\n'

function reply(res,status,payload){
 res.writeHead(status,{...securityHeaders,'Content-Type':'application/json; charset=utf-8'})
 res.end(JSON.stringify(payload))
}

async function body(req){
 if(!req.headers['content-type']?.startsWith('application/json'))throw Error('请求格式无效。')
 const chunks=[];let length=0
 for await(const chunk of req){
  length+=chunk.length
  if(length>2048)throw Error('请求内容过长。')
  chunks.push(chunk)
 }
 return JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}')
}

function publicCar(c){
 const {id,s,d,x,y,z,yaw,v,lat,w,rack,roll,pitch,rpm,gear,shift,skid,brake,gas,spin,hit,done,retired,laps,begin,ghost,nitro,boost,lastSplit}=c
 return {id,s,d,x,y,z,yaw,v,lat,w,rack,roll,pitch,rpm,gear,shift,skid,brake,gas,spin,hit,done,retired,laps,begin,ghost,nitro,boost,lastSplit}
}
function roomState(room){
 return {
  code:room.code,host:room.host,track:room.track,laps:room.laps,weather:room.weather,phase:room.phase,
  match:room.match?{id:room.match.id,grid:room.match.grid}:null,
  players:[...room.members.values()].filter(p=>!p.left).map(p=>({
   id:p.id,name:p.name,ready:p.ready,connected:!!p.stream,model:p.model,loaded:p.loaded
  }))
 }
}
function results(match){
 return order(match.game).map(c=>({
  player:match.grid[c.id].id,name:match.grid[c.id].name,time:c.done,best:c.laps.length?Math.min(...c.laps):null,retired:c.retired
 }))
}
function snapshot(match){
 return {id:match.id,phase:match.phase,pre:match.pre,time:match.game.t,weather:match.game.weather,cars:match.game.cars.map(publicCar),
  results:match.phase==='results'?results(match):null}
}
function push(player,data){
 const stream=player.stream
 if(!stream||stream.writableEnded)return
 if(stream.writableLength>128*1024){stream.destroy();return}
 stream.write(data)
}
function broadcast(room,type,state){
 const data=event(type,state)
 for(const p of room.members.values())push(p,data)
}

export function createLanServer(){
 const rooms=new Map()
 function publish(room){broadcast(room,'room',roomState(room))}
 function detach(room,p){
  if(p.left)return
  p.left=true;p.input=idle
  const stream=p.stream;p.stream=null;stream?.end()
  if(room.match){
   const c=room.match.game.cars.find(c=>room.match.grid[c.id].id===p.id)
   if(c&&!c.done){c.retired=true;c.v=0;c.boost=0}
  }
  room.members.delete(p.id)
  if(!room.members.size){rooms.delete(room.code);return}
  if(room.host===p.id)room.host=room.members.keys().next().value
  publish(room)
 }
 function begin(room,now){
  const active=[...room.members.values()]
  const track=tracks.find(item=>item.id===room.track)
  const grid=active.map((p,i)=>({id:p.id,name:p.name,model:p.model,build:p.build,slot:i}))
  const specs=grid.map(p=>carSpec(carById(p.model),p.build))
  for(const p of active){p.loaded=false;p.input=idle;p.lastInput=0;p.lastReset=0}
  const match={id:randomBytes(6).toString('hex'),phase:'loading',grid,game:multiplayerRace(room.laps,track,specs,room.weather),
   pre:3.15,loadUntil:now+24000,bank:0,lastStep:now,lastPush:0,finishAt:null}
  room.match=match;room.phase='race';publish(room)
 }
 function nextRound(room){
  room.phase='lobby';room.match=null
  for(const p of room.members.values()){p.ready=p.id===room.host;p.loaded=false}
  publish(room)
 }
 function action(room,p,data,now){
  switch(data.action){
   case 'input':
    if(room.phase!=='race')return
    p.input={up:data.up===true,down:data.down===true,turn:data.turn===1?1:data.turn===-1?-1:0,
     hand:data.hand===true,boost:data.boost===true,assist:data.assist!==false}
    p.lastInput=now
    return
   case 'leave':detach(room,p);return
   case 'loaded':
    if(room.phase==='race'&&data.match===room.match.id&&!p.loaded){p.loaded=true;publish(room)}
    return
   case 'reset':{
    const match=room.match
    const entry=match?.grid.find(row=>row.id===p.id)
    const car=match?.game.cars[entry?.slot]
    if(match?.phase==='run'&&car&&!car.done&&!car.retired&&now-p.lastReset>2200){
     recover(car);p.lastReset=now
    }
    return
   }
   case 'ready':
    if(room.phase==='lobby'){p.ready=data.ready===true;publish(room)}
    return
  }
  if(p.id!==room.host)throw Error('这项操作由房主控制。')
  if(data.action==='configure'&&room.phase==='lobby'){
   if(isTrack(data.track))room.track=data.track
   if([1,2,3].includes(data.laps))room.laps=data.laps
   if(data.weather!==undefined)room.weather=weatherMode(data.weather)
   publish(room);return
  }
  if(data.action==='start'&&room.phase==='lobby'){
   const members=[...room.members.values()]
   if(members.length<2||members.some(player=>!player.stream||(!player.ready&&player.id!==p.id)))throw Error('需要至少两位在线玩家，其他玩家准备后可发车。')
   begin(room,now);return
  }
  if(data.action==='again'&&room.phase==='results'){nextRound(room);return}
  throw Error('房间当前无法执行此操作。')
 }
 function update(){
  const now=performance.now()
  for(const room of rooms.values()){
   for(const p of room.members.values())if(!p.stream&&now-p.disconnected>grace)detach(room,p)
   const match=room.match
   if(!match||room.phase!=='race'||!room.members.size)continue
   const dt=Math.min(.12,(now-match.lastStep)/1000);match.lastStep=now
   if(match.phase==='loading'){
    if([...room.members.values()].every(p=>p.loaded)||now>=match.loadUntil)match.phase='grid'
   }else if(match.phase==='grid'){
    match.pre=Math.max(0,match.pre-dt)
    if(!match.pre)match.phase='run'
   }else{
    match.bank+=dt
    const inputs=match.grid.map(row=>{
     const p=room.members.get(row.id)
     return p?.stream&&now-p.lastInput<500?p.input:idle
    })
    while(match.bank>=step){
     tick(match.game,inputs,step);match.bank-=step
    }
    if(match.finishAt===null&&match.game.cars.some(c=>c.done))match.finishAt=match.game.t+70
    if(match.game.cars.every(c=>c.done||c.retired)||match.game.t>=900||match.game.t>=(match.finishAt??Infinity)){
     match.phase='results';room.phase='results';publish(room)
    }
   }
   if(match.phase==='results'||now-match.lastPush>=snapshotEvery){
    broadcast(room,'snapshot',snapshot(match));match.lastPush=now
   }
  }
 }
 function connect(req,res,parsed){
  const room=rooms.get(parsed.searchParams.get('code'))
  const p=room?.members.get(parsed.searchParams.get('player'))
  if(!p||p.token!==parsed.searchParams.get('token'))return reply(res,404,{error:'房间已失效。'})
  res.writeHead(200,{...securityHeaders,'Content-Type':'text/event-stream; charset=utf-8','X-Accel-Buffering':'no'})
  res.flushHeaders()
  const old=p.stream;p.stream=res;old?.end()
  p.disconnected=0
  res.write('retry: 650\n\n')
  res.on('close',()=>{
   if(p.stream!==res)return
   p.stream=null;p.disconnected=performance.now();p.input=idle
   if(!p.left)publish(room)
  })
  publish(room)
  if(room.match)push(p,event('snapshot',snapshot(room.match)))
 }
 async function handle(req,res){
  let url
  try{url=new URL(req.url,'http://localhost')}catch{return reply(res,400,{error:'请求无效。'})}
  const path=url.pathname
  if(req.method==='GET'&&(path==='/'||path==='/index.html')){
   const page=await readFile(gamePage)
   res.writeHead(200,{...securityHeaders,'Content-Type':'text/html; charset=utf-8','Content-Length':page.length});res.end(page);return
  }
  if(req.headers['sec-fetch-site']==='cross-site')return reply(res,403,{error:'请通过房主的游戏地址打开。'})
  if(req.method==='GET'&&path==='/api/lan/health')return reply(res,200,{game:'coast-gt',version:1,addresses:lanAddresses()})
  if(req.method==='GET'&&path==='/api/lan/events')return connect(req,res,url)
  if(req.method!=='POST'||!['/api/lan/create','/api/lan/join','/api/lan/action'].includes(path))return reply(res,404,{error:'找不到此页面。'})
  if(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)return reply(res,403,{error:'请从当前游戏页面操作。'})
  let data
  try{data=await body(req);if(!data||typeof data!=='object')throw Error()}catch{return reply(res,400,{error:'请求格式无效。'})}
  const now=performance.now()
  if(path==='/api/lan/action'){
   const room=rooms.get(data.code),p=room?.members.get(data.player)
   if(!p||data.token!==p.token)return reply(res,404,{error:'房间已失效。'})
   try{action(room,p,data,now);return reply(res,200,{ok:true})}
   catch(error){return reply(res,409,{error:error.message})}
  }
  let room=rooms.get(typeof data.code==='string'?data.code.toUpperCase():'')
  const creating=path.endsWith('/create')
  if(creating){
   if(rooms.size>=roomLimit)return reply(res,409,{error:'服务器的房间已满。'})
   let code
   do{code=Array.from({length:5},()=>codeAlphabet[randomInt(codeAlphabet.length)]).join('')}while(rooms.has(code))
   room={code,host:null,track:isTrack(data.track)?data.track:'city',laps:[1,2,3].includes(data.laps)?data.laps:2,weather:weatherMode(data.weather),phase:'lobby',members:new Map(),match:null}
   rooms.set(code,room)
  }else{
   if(!room)return reply(res,404,{error:'未找到该房间，请核对房间码。'})
   if(room.phase!=='lobby')return reply(res,409,{error:'比赛进行中，请等待房主开启下一场。'})
   if(room.members.size>=playerLimit)return reply(res,409,{error:'房间已满。'})
  }
  const id=randomBytes(8).toString('hex'),token=randomBytes(16).toString('hex'),model=carById(data.model)
  const name=(typeof data.name==='string'?data.name.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,16):'')||'车手 '+(room.members.size+1)
  room.members.set(id,{id,token,name,model:model.id,build:normalizeBuild(model,data.build),ready:creating,loaded:false,stream:null,disconnected:now,input:idle,lastInput:0,lastReset:0,left:false})
  if(creating)room.host=id
  publish(room)
  return reply(res,200,{code:room.code,player:id,token,state:roomState(room)})
 }
 const server=createServer((req,res)=>{
  handle(req,res).catch(error=>{
   console.error(error.message)
   if(!res.headersSent)reply(res,500,{error:'请在项目目录执行 npm run build 后重试。'})
   else res.end()
  })
 })
 const simulation=setInterval(update,10),heartbeat=setInterval(()=>{
  for(const room of rooms.values())for(const p of room.members.values())push(p,': pulse\n\n')
 },7000)
 simulation.unref();heartbeat.unref()
 server.once('close',()=>{clearInterval(simulation);clearInterval(heartbeat)})
 return server
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const port=Number(process.env.COAST_GT_PORT||8080)
 const server=createLanServer()
 server.listen(port,'0.0.0.0',()=>{
  console.log(`Coast GT · http://localhost:${port}/`)
  for(const interfaces of Object.values(networkInterfaces()))for(const info of interfaces??[]){
   if(info.family==='IPv4'&&!info.internal)console.log(`同一局域网： http://${info.address}:${port}/`)
  }
 })
}
