// Local room authority. Only the packaged game is published on the LAN.
import {createServer} from 'node:http'
import {createReadStream,statSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {networkInterfaces} from 'node:os'
import {randomInt,randomBytes} from 'node:crypto'
import {WebSocketServer} from 'ws'
import {checkPlan,carts,needed,makeRun,update} from './sim.js'
import {setupError,staff} from './jobs.js'
import {dispatch,walkCommand,validatePlan,validatePlayer,validateSteering} from './lanrules.js'
import {snapshot} from './wire.js'
import {stepWander} from './wander.js'

const port=Number(process.env.PORT||5417),base=join(dirname(process.argv[1]),'web')
const rooms=new Map()
const loop=ip=>ip==='127.0.0.1'
const privateIP=ip=>/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)
function addresses(){
 const list=Object.entries(networkInterfaces()).flatMap(([name,items])=>items
 .filter(i=>!i.internal&&i.family==='IPv4'&&privateIP(i.address)&&! /^(utun|tun|docker|veth|awdl|llw|tailscale)/i.test(name))
 .map(i=>({ip:i.address,name})))
 return list.sort((a,b)=>Number(b.name==='en0')-Number(a.name==='en0'))
}
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',mp3:'audio/mpeg',glb:'model/gltf-binary'}
const allowed=req=>{
 const {remoteAddress:remote,localAddress:local}=req.socket
 return (loop(remote)||privateIP(remote))&&(req.headers.host===local+':'+port||loop(remote)&&req.headers.host==='localhost:'+port)
}
const http=createServer((req,res)=>{
 if(!allowed(req)||!['GET','HEAD'].includes(req.method))return res.writeHead(403).end()
 const url=req.url.split('?')[0]
 if(url==='/market-health')return res.writeHead(200,{'Cache-Control':'no-store'}).end('market-day-lan-v1')
 if(!/^\/(?:index\.html|game\.js|style\.css|models\/[a-z0-9_-]+\.glb|audio\/[a-z0-9_-]+\.mp3)?$/.test(url))return res.writeHead(404).end()
 const file=join(base,url==='/'?'index.html':url)
 const stat=statSync(file,{throwIfNoEntry:false})
 if(!stat?.isFile())return res.writeHead(404).end()
 const ext=file.split('.').pop()
 res.setHeader('Content-Type',types[ext])
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Cache-Control',ext==='mp3'||ext==='glb'?'private, max-age=3600':'no-store')
 res.setHeader('Content-Length',stat.size)
 if(req.method==='HEAD')return res.end()
 createReadStream(file).on('error',()=>res.destroy()).pipe(res)
})
const io=new WebSocketServer({noServer:true,maxPayload:24576,perMessageDeflate:false})
http.on('upgrade',(req,socket,head)=>{
 if(!allowed(req)||req.url!=='/room'||req.headers.origin!=='http://'+req.headers.host||io.clients.size>=64)return socket.destroy()
 io.handleUpgrade(req,socket,head,ws=>io.emit('connection',ws,req))
})
function send(ws,msg){
 if(ws?.readyState===1)ws.send(typeof msg==='string'?msg:JSON.stringify(msg))
}
function check(ok,message){if(!ok)throw Error(message)}
function notify(r,msg){const data=JSON.stringify(msg);for(const p of r.seats)send(p.ws,data)}
const players=r=>r.seats.filter(s=>s.playing)
const name=v=>typeof v==='string'?Array.from(v.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,10).join(''):''
function add(r,ws,nick,profile){
 const host=!r.seats.length
 const p={id:++r.serial,token:randomBytes(24).toString('hex'),name:name(nick)||(host?'店长':'顾客 '+r.serial),
  profile:validatePlayer(profile||{job:'shopper',id:['mom','gran','student','man'][players(r).length],nav:true,cart:'classic'}),
  ready:false,playing:true,host}
 r.seats.push(p)
 bind(r,p,ws)
}
function bind(r,s,ws){
 if(s.ws){send(s.ws,{t:'closed',message:'此席位已在另一个标签页打开'});s.ws.close()}
 s.ws=ws;s.gone=0;s.move=null;ws.room=r;ws.seat=s
 send(ws,{t:'seat',id:s.id,code:r.code,token:s.token,host:s.host,addresses:s.host?addresses():undefined})
 if(!r.run)lobby(r)
 else{enter(r,s);status(r)}
}
function lobby(r){
 const list=players(r)
 notify(r,{t:'lobby',code:r.code,plan:r.plan,rev:r.rev,members:r.seats.map(s=>({
  id:s.id,index:list.indexOf(s),host:s.host,online:!!s.ws,name:s.name,ready:s.ready,profile:s.profile
 }))})
}
function enter(r,s){
 send(s.ws,{t:'play',index:r.list.indexOf(s),host:s.host,plan:r.plan,setup:r.setup,round:r.round,data:snapshot(r.run)})
}
function status(r){
 r.missing=r.seats.filter(p=>!p.ws).map(p=>p.name)
 if(r.missing.length)for(const s of r.seats)s.move=null
 notify(r,{t:'status',missing:r.missing})
}
function start(r){
 const list=players(r),setup=list.map(s=>({...s.profile,name:s.name}))
 check(list.length,'请先加入一位采购员')
 check(r.seats.every(p=>p.ws&&(p.host||p.ready)),'请等待所有玩家上线并准备')
 const err=setupError(setup)||checkPlan(r.plan)
 check(!err,err)
 for(const s of setup)check(staff(s)||carts[s.cart].cap>=needed(r.plan.mission),s.name+' 需要更大的推车')
 r.list=list;r.setup=setup;r.run=makeRun(r.plan,setup);r.round++
 r.acc=0;r.last=performance.now();r.next=r.last;r.sentEnd=false;r.missing=[]
 stepWander(r.run,0)
 for(const s of r.seats){s.move=null;enter(r,s)}
}
function remove(r,s,message){
 r.seats.splice(r.seats.indexOf(s),1)
 if(s.ws){s.ws.seat=null;send(s.ws,{t:'closed',message});s.ws.close();s.ws=null}
}
function closeRoom(r){
 rooms.delete(r.code)
 for(const s of [...r.seats])remove(r,s,'房主已解散房间')
}
function command(ws,m){
 const s=ws.seat,r=ws.room
 if(!s){
  check(!r,'已离开房间')
  if(m.t==='create'){
   check(ws.local,'请在房主电脑上创建房间')
   check(rooms.size<12,'房间数量达到上限，请先关闭闲置房间')
   const plan=validatePlan(m.plan)
   let code
   do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
   const room={code,plan,rev:1,seats:[],serial:0,run:null,round:0}
   add(room,ws,m.name,m.profile)
   rooms.set(code,room)
   return
  }
  const room=rooms.get(m.code)
  check(room,'房间不存在或已关闭，请重新扫码')
  if(m.t==='resume'){
   const seat=room.seats.find(p=>p.token===m.token)
   check(seat&&(!seat.host||ws.local),'该席位已失效，请重新加入')
   return bind(room,seat,ws)
  }
  check(m.t==='join','请先加入房间')
  check(!room.run,'本局已经开始，请等待房主返回大厅')
  check(players(room).length<4,'四个玩家席位已满')
  return add(room,ws,m.name)
 }
 check(s.ws===ws,'此连接已失效')
 if(m.t==='leave'&&s.host)return closeRoom(r)
 if(m.t==='back'){
  check(s.host&&r.run,'仅房主可以结束本局')
  r.run=null;r.list=null;r.setup=null;r.rev++
  for(const p of r.seats){p.ready=false;p.move=null}
  return lobby(r)
 }
 if(r.run){
  check(['move','act','walk'].includes(m.t),'本局进行中，仅房主能返回大厅')
  const p=r.run.players[r.list.indexOf(s)]
  if(!p||m.round!==r.round||r.run.done||r.missing.length)return
  if(m.t==='move'){
   s.move=validateSteering(m.input);s.when=Date.now()
  }else if(m.t==='walk')walkCommand(r.run,p,m.target)
  else dispatch(r.run,p,m.action,m.arg)
  return
 }
 switch(m.t){
  case 'start':check(s.host,'仅房主可以开局');return start(r)
  case 'plan':
   check(s.host,'仅房主可以调整超市和任务')
   r.plan=validatePlan(m.plan);r.rev++
   for(const p of r.seats)p.ready=false
   break
  case 'remove':{
   check(s.host,'仅房主可以移除玩家')
   const p=r.seats.find(v=>!v.host&&v.id===m.id)
   check(p,'找不到这个席位')
   remove(r,p,'房主已移除你的席位');break
  }
  case 'leave':remove(r,s,'已离开房间');break
  case 'watch':
   check(s.host,'只有房主可以切换观战')
   check(s.playing||players(r).length<4,'席位已满，房主可继续观战')
   s.playing=!s.playing
   if(s.playing)s.profile.job='shopper'
   break
  case 'profile':{
   check(s.playing&&['id','cart','job','nav'].includes(m.key),'请选择有效身份')
   const profile=validatePlayer({...s.profile,[m.key]:m.value})
   check(!staff(profile)||!players(r).some(p=>p!==s&&p.profile.job===profile.job),'该岗位已有人，请改选其他身份')
   s.profile=profile;s.ready=false;break
  }
  case 'name':s.name=name(m.name)||s.name;break
  case 'ready':
   check(!s.host&&m.rev===r.rev,'任务已更新，请核对后重新准备')
   check(!m.ready||staff(s.profile)||carts[s.profile.cart].cap>=needed(r.plan.mission),'请改用容量更大的推车')
   s.ready=m.ready===true;break
  default:return
 }
 lobby(r)
}
io.on('connection',(ws,req)=>{
 ws.opened=Date.now()
 ws.local=loop(req.socket.remoteAddress)
 ws.live=true;ws.on('pong',()=>ws.live=true)
 ws.on('error',()=>ws.terminate())
 let since=Date.now(),count=0,seq=0
 ws.on('message',(raw,binary)=>{
  if(Date.now()-since>1000){since=Date.now();count=0}
  if(binary||++count>(ws.seat?100:12))return ws.close(1008)
  try{
   const m=JSON.parse(raw)
   if(!Number.isSafeInteger(m?.seq)||m.seq<=seq)return
   seq=m.seq
   command(ws,m)
  }catch(e){
   send(ws,{t:'error',message:/[\u4e00-\u9fff]/.test(e.message)?e.message:'操作无效，请重试'})
  }
 })
 ws.on('close',()=>{
  const s=ws.seat,r=ws.room
  if(!s||s.ws!==ws)return
  s.ws=null;s.gone=Date.now();s.move=null
  if(r.run)status(r)
  else lobby(r)
 })
})
setInterval(()=>{
 for(const ws of io.clients){
  if(!ws.live||!ws.seat&&Date.now()-ws.opened>9000){ws.terminate();continue}
  ws.live=false;ws.ping()
 }
 const time=Date.now()
 for(const r of rooms.values()){
  const host=r.seats[0]
  if(!host.ws&&time-host.gone>600000){closeRoom(r);continue}
  for(const s of [...r.seats])if(!r.run&&!s.host&&!s.ws&&time-s.gone>180000){remove(r,s);lobby(r)}
 }
},8000)
setInterval(()=>{
 const now=performance.now()
 for(const r of rooms.values()){
  if(!r.run||r.sentEnd)continue
  const dt=Math.min(.2,(now-r.last)/1000);r.last=now
  if(r.missing.length&&!r.run.done)continue
  r.acc+=dt
  const input=r.list.map(s=>Date.now()-s.when<550?s.move:null)
  while(r.acc>=1/90&&!r.run.done){
   update(r.run,input,1/90);stepWander(r.run,1/90);r.acc-=1/90
  }
  if(now>=r.next||r.run.done){
   const packet=JSON.stringify({t:'snap',data:snapshot(r.run)})
   for(const p of r.seats){
    if(p.ws?.bufferedAmount>512*1024)p.ws.terminate()
    else send(p.ws,packet)
   }
   r.run.events.length=0;r.next=now+47;r.sentEnd=r.run.done
  }
 }
},10)
http.on('error',err=>{
 console.error(err.code==='EADDRINUSE'?'房间端口已被占用，请关闭旧服务或改用其他端口':err.message)
 process.exit(1)
})
http.listen(port,'0.0.0.0',()=>{
 console.log('超市大作战 · 局域网房主  http://127.0.0.1:'+port+'/#host')
 for(const n of addresses())console.log('同网设备  http://'+n.ip+':'+port+'/#lan')
 console.log('请保留此窗口。按 Control + C 关闭联机服务。')
})
