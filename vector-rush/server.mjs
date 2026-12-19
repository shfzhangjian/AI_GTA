import http from 'node:http'
import os from 'node:os'
import fs from 'node:fs'
import {WebSocketServer} from 'ws'
import QR from 'qrcode'
import {course,grid,step} from './public/sim.mjs'
const port=Number(process.env.PORT||8787)
const ips=Object.entries(os.networkInterfaces()).flatMap(([name,items])=>items.filter(i=>!i.internal&&i.family==='IPv4'&&!/virtual|vmware|vEthernet|tailscale/i.test(name)&&!i.cidr.endsWith('/32')).map(i=>i.address))
const urls=ips.map(ip=>'http://'+ip+':'+port)
const server=http.createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/lan'){
  const code=new URLSearchParams(req.url.split('?')[1]).get('room')||''
  const links=urls.map(base=>base+(/^\d{4}$/.test(code)?'/?room='+code:''))
  const data=await Promise.all(links.map(async url=>({url,qr:await QR.toDataURL(url,{margin:2})})))
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));return
 }
 const name=path==='/'?'index.html':path.slice(1)
 const mime={glb:'model/gltf-binary',mjs:'text/javascript',html:'text/html',css:'text/css',js:'text/javascript',woff2:'font/woff2',png:'image/png'}[name.split('.').pop()]
 if(!mime||!/^[-a-z0-9.]+$/i.test(name)){res.writeHead(404);res.end();return}
 const file=['three.module.js','three.core.js'].includes(name)?'node_modules/three/build/'+name:'public/'+name
 fs.readFile(new URL(file,import.meta.url),(err,data)=>{
  if(err){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-cache'});res.end(data)
 })
})
const ws=new WebSocketServer({server,maxPayload:2048})
const rooms=new Map(), circuits=[0,1,2].map(course)
function send(w,data){if(w.readyState===1&&w.bufferedAmount<100000)w.send(JSON.stringify(data))}
function lobby(r){
 for(const w of r.members)send(w,{type:'lobby',code:r.code,index:r.index,laps:r.laps,host:w===r.members[0],names:r.members.map(m=>m.nick),models:r.members.map(m=>m.model)})
}
function leave(w){
 const r=w.room
 if(!r)return
 w.room=null
 r.members.splice(r.members.indexOf(w),1)
 if(!r.members.length)rooms.delete(r.code)
 else if(r.race){r.race.players[w.slot].ai=true;delete r.inputs[w.slot]}
 else lobby(r)
}
ws.on('connection',(w,req)=>{
 if(req.headers.origin!=='http://'+req.headers.host){w.close();return}
 w.alive=true
 w.on('pong',()=>w.alive=true)
 w.on('error',()=>leave(w))
 w.on('close',()=>leave(w))
 w.on('message',raw=>{
  let m
  try{m=JSON.parse(raw)}catch{return}
  if(!m)return
  const error=message=>send(w,{type:'error',message})
  let r=w.room
  if(m.type==='leave')return leave(w)
  if(!r){
   if(m.type==='create'){
    if(rooms.size>=100)return error('房间已满')
    let code
    do{code=String(Math.floor(Math.random()*9000)+1000)}while(rooms.has(code))
    r={code,index:[0,1,2].includes(m.index)?m.index:0,laps:[1,2,3].includes(m.laps)?m.laps:3,members:[]}
    rooms.set(code,r)
   }else if(m.type==='join'){
    r=rooms.get(m.code)
    if(!r)return error('未找到房间，请检查房间号')
    if(r.race)return error('比赛正在进行，请等待下一场')
    if(r.members.length>=8)return error('房间已满')
   }else return
   w.nick=String(m.nick||'').trim().slice(0,10)||'飞行员 '+(r.members.length+1)
   w.model=Number.isInteger(m.model)&&m.model>=0&&m.model<8?m.model:0
   w.room=r;r.members.push(w);lobby(r);return
  }
  if(m.type==='start'&&w===r.members[0]&&!r.race){
   r.race=grid(r.members.map(m=>m.nick),r.laps,r.members.map(m=>m.model));r.inputs={};r.end=null
   r.members.forEach((member,i)=>{member.slot=i;send(member,{type:'start',id:i,race:r.race,index:r.index})})
  }
  if(m.type==='input'&&r.race)r.inputs[w.slot]={turn:Math.sign(Number(m.turn))||0,boost:!!m.boost,brake:!!m.brake,gas:!!m.gas,skill:!!m.skill}
 })
})
setInterval(()=>{for(const w of ws.clients){if(!w.alive)w.terminate();else{w.alive=false;w.ping()}}},8000)
let then=performance.now(),acc=0
setInterval(()=>{
 const now=performance.now()
 acc+=Math.min(.25,(now-then)/1000);then=now
 const ticks=Math.floor(acc*60);acc-=ticks/60
 for(const r of rooms.values()){
  if(!r.race)continue
  for(let j=0;j<ticks;j++)step(r.race,circuits[r.index],r.inputs,1/60)
  for(const m of r.members)send(m,{type:'sync',race:r.race})
  if(r.members.every(m=>r.race.players[m.slot].finish!=null)){
   r.end??=now
   if(now-r.end>5000){r.race=null;lobby(r)}
  }
 }
},1000/30)
server.listen(port,'0.0.0.0',()=>console.log('Vector Rush   http://localhost:'+port+'    LAN: '+urls.join(' ')))
