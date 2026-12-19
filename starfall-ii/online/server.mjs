import http from 'node:http'
import os from 'node:os'
import fs from 'node:fs'
import {randomBytes, randomInt} from 'node:crypto'
import {WebSocketServer,WebSocket} from 'ws'
import { Match } from '../src/sim.js'
import {IDS,SHOP,clamp} from '../src/data.js'
import {packEvent,snapshot} from './protocol.js'

const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const code=()=>Array.from({length:7},()=>ALPHABET[randomInt(ALPHABET.length)]).join('')
const name=s=>typeof s==='string'?Array.from(s.normalize('NFC').replace(/[^\p{L}\p{N} _-]/gu,'').trim()).slice(0,9).join(''):''
const point=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)?{x:clamp(x,-46.9,46.9),z:clamp(z,-46.9,46.9)}:null
const stand=()=>({x:0,z:0,fire:false,aim:null})
const text=(ws,x)=>{if(ws?.readyState===WebSocket.OPEN)ws.send(typeof x==='string'?x:JSON.stringify(x))}
const fail=(ws,msg)=>text(ws,{op:'error',msg})
function availableHero(room,team,wanted,except){
 if(room.players.filter(p=>p!==except&&p.team===team).length>=5)return
 let free=IDS.filter(k=>!room.players.some(p=>p!==except&&p.team===team&&p.hero===k))
 return free.includes(wanted)?wanted:free[0]
}
function playerList(r){
 return r.players.map(({team,name,hero,id,ready,ws,slot})=>({team,name,hero,id,ready,connected:!!ws,slot}))
}
function lobby(r){
 let data={op:'room',code:r.code,owner:r.owner,bridge:r.bridge,phase:r.phase,players:playerList(r)}
 for(let p of r.players)text(p.ws,{...data,me:p.id})
}
function memberName(r,n){
 let base=name(n)||'旅人'
 let s=base,k=1
 while(r.players.some(p=>p.name===s))s=base.slice(0,7)+(++k)
 return s
}
function restoreBot(r,p){
 let u=r.match?.heroes[p.slot]
 if(!u)return
 u.job=u.mark=u.task=u.destination=u.intent=u.bypass=u.steerSample=null;u.bot=true;u.input=stand();u.focus=null;u.route=[];u.recall=0;u.think=0;u.nick=''
}
function attach(r,p,ws){
 p.ws=ws;ws.room=r;ws.p=p;p.away=0;p.last=Date.now()
 text(ws,{op:'ticket',code:r.code,token:p.token,id:p.id})
 if(!r.players.some(h=>h.id===r.owner&&h.ws))r.owner=p.id
 if(r.match){
  let u=r.match.heroes[p.slot];u.job=u.mark=u.task=u.destination=u.intent=u.bypass=u.steerSample=null;u.bot=false;u.input=stand();u.nick=p.name;u.route=[];u.focus=null
 }
 lobby(r)
 if(r.match)text(ws,snapshot(r.match,[]))
}
function remove(r,p,permanent=false){
 restoreBot(r,p)
 if(p.ws){p.ws.room=null;p.ws.p=null}
 p.ws=null;p.away=Date.now();p.ready=false
 if(permanent)r.players=r.players.filter(k=>k!==p)
 if(p.id===r.owner)r.owner=r.players.find(k=>k.ws)?.id||r.players[0]?.id
 lobby(r)
}
function begin(r){
 let seats=Array(10).fill(null)
 for(let t=0;t<2;t++)r.players.filter(p=>p.team===t).forEach((p,i)=>{
    p.slot=t*5+i;seats[p.slot]={hero:p.hero,name:p.name}
 })
 r.events=[];r.phase='game';r.nextTick=performance.now()+650
 r.match=new Match('sun',1,e=>r.events.push(packEvent(e)),randomInt(1,1e8),r.bridge,seats)
 lobby(r)
 let first=snapshot(r.match,[])
 for(let p of r.players)text(p.ws,first)
}
function execute(u,m,k,a){
 if(k==='skill'&&Number.isInteger(a)&&a>=0&&a<=2)m.cast(a,u)
 if(k==='clear'){u.focus=null;u.route=[]}
 if(k==='back')m.back(u)
 if(k==='heal')m.potion(u)
 if(k==='rally')m.rally(u)
 if(k==='move'&&Array.isArray(a)&&point(a[0],a[1]))m.order(point(a[0],a[1]),a[2]===true,u)
 if(Number.isInteger(a)&&a>=0&&a<SHOP.length){
  if(k==='buy')m.buy(a,u)
  if(k==='sell')m.sell(a,u)
 }
}
function message(ws,d,rooms){
 if(!d||typeof d!=='object'||Array.isArray(d))return
 let {op}=d,r=ws.room,p=ws.p
 if(op==='ping'){text(ws,{op:'pong',at:Number(d.at)||0});return}
 if(!p){
  if(!['join','create','resume'].includes(op))return
  if(op==='create'){
   if(rooms.size>=12)return fail(ws,'房间数量已满')
   let key=code();while(rooms.has(key))key=code()
   r={code:key,bridge:!!d.bridge,owner:1,nextId:1,phase:'lobby',players:[]};rooms.set(key,r)
  }else{
   r=rooms.get(String(d.code).trim().toUpperCase())
   if(!r)return fail(ws,'房间不存在或已关闭')
  }
  if(op==='resume'){
   let returning=r.players.find(h=>h.token===d.token)
   if(!returning)return fail(ws,'重连席位已过期，请重新加入')
   if(returning.ws){
     let old=returning.ws;old.p=old.room=null;old.close(4009,'another tab')
   }
   attach(r,returning,ws);return
  }
  if(r.phase!=='lobby')return fail(ws,'本局已经开始，请等房主返回房间')
  if(r.players.length>=10)return fail(ws,'房间已经满员')
  let side=d.team===1?1:0
  let hero=availableHero(r,side,d.hero)
  if(!hero){side=1-side;hero=availableHero(r,side,d.hero)}
  p={id:r.nextId++,team:side,hero,name:memberName(r,d.name),ready:false,token:randomBytes(20).toString('base64url')}
  r.players.push(p);attach(r,p,ws);return
 }
 if(op==='leave'){remove(r,p,true);if(!r.players.length)rooms.delete(r.code);text(ws,{op:'left'});return}
 if(r.phase==='game'){
   let u=r.match.heroes[p.slot]
   if(op==='input'&&Array.isArray(d.controls)){
    let [x,z,a,b,c]=d.controls
    if(!Number.isFinite(x)||!Number.isFinite(z))return
    u.input={x:clamp(x,-1,1),z:clamp(z,-1,1),fire:a===1,aim:point(b,c)}
    p.last=Date.now()
   }
   if(op==='act'&&ws.acts++<26)execute(u,r.match,d.k,d.a)
   return
 }
 const host=p.id===r.owner
 if(op==='reset'&&host&&r.phase==='end'){
  r.phase='lobby';r.match=null
  r.players=r.players.filter(q=>q.ws)
  for(let q of r.players){q.slot=null;q.ready=false}
  lobby(r);return
 }
 if(r.phase!=='lobby')return
 if(op==='hero'){
   if(!IDS.includes(d.hero))return
   if(availableHero(r,p.team,d.hero,p)!==d.hero)return fail(ws,'这位英雄已由队友选择')
   p.hero=d.hero;p.ready=false
 }else if(op==='side'){
   let hero=availableHero(r,1-p.team,p.hero,p)
   if(!hero)return fail(ws,'另一队已有五名玩家')
   p.hero=hero;p.team=1-p.team;p.ready=false
 }else if(op==='map'&&host){
   r.bridge=!!d.bridge
   for(let q of r.players)q.ready=false
 }else if(op==='ready')p.ready=!!d.value
 else if(op==='begin'&&host){
   let present=r.players.filter(q=>q.ws)
   if(present.length<2)return fail(ws,'至少两位真人才能开启联机对局')
   if(present.some(q=>q!==p&&!q.ready))return fail(ws,'请等待其他玩家准备')
   r.players=present;begin(r);return
 }else return
 lobby(r)
}
export function lanAddress(){
 let interfaces=os.networkInterfaces()
 let get=(n)=>interfaces[n]?.find(o=>!o.internal&&o.family==='IPv4'&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(o.address))?.address
 const options=['en0','en1',...Object.keys(interfaces).filter(n=>!/^utun|^awdl|^bridge|^llw/.test(n))]
 return options.map(get).find(Boolean)||'127.0.0.1'
}
export async function listen({host=lanAddress(),port=48773,file='index.html',speed=1}={}){
 const page=Buffer.from(fs.readFileSync(file,'utf8').replace('<html ', '<html data-lan="true" '))
 const rooms=new Map(),marker='Starfall LAN 2'
 const server=http.createServer((req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('X-Frame-Options','DENY')
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  if(req.url==='/health'){res.writeHead(200,{'Content-Type':'text/plain'});res.end(marker);return}
  if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return}
  if(req.url!=='/'){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':page.length})
  res.end(req.method==='HEAD'?undefined:page)
 })
 const wss=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:{threshold:640,zlibDeflateOptions:{level:2}}})
 server.on('upgrade',(req,socket,head)=>{
  const origin=req.headers.origin
  if(req.url!=='/play'||wss.clients.size>=60||req.headers.host!==host+':'+server.address().port||
   (origin&&origin!=='http://'+req.headers.host)){socket.destroy();return}
  wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws))
 })
 wss.on('connection',ws=>{
   ws.ok=true;ws.acts=ws.count=0
   ws.on('error',()=>{})
   ws.on('pong',()=>ws.ok=true)
   ws.on('close',()=>{if(ws.room&&ws.p&&ws.p.ws===ws)remove(ws.room,ws.p)})
   ws.on('message',(payload,binary)=>{
     if(++ws.count>130||binary){ws.close(1008);return}
     let obj;try{obj=JSON.parse(payload.toString())}catch{return}
     message(ws,obj,rooms)
   })
 })
 let seconds=0
 const health=setInterval(()=>{
  const ping=++seconds%8===0
  for(let ws of wss.clients){
   ws.count=ws.acts=0
   if(!ping)continue
   if(!ws.ok)ws.terminate()
   else if(ws.readyState===1){ws.ok=false;ws.ping()}
  }
  for(let [key,r] of rooms){
   for(let p of [...r.players])if(!p.ws&&Date.now()-p.away>90000)remove(r,p,true)
   if(!r.players.length)rooms.delete(key)
  }
 },1000)
 const ticker=setInterval(()=>{
   const now=performance.now()
   for(let r of rooms.values()){
     if(r.phase!=='game'||now<r.nextTick)continue
     let m=r.match
     for(let p of r.players)if(p.ws&&Date.now()-p.last>840)m.heroes[p.slot].input=stand()
     let last=m.n,loop=0
     while(r.nextTick<=now&&loop++<Math.max(6,speed*2)&&m.winner==null){
      m.step(1/30);r.nextTick+=1000/(30*speed)
     }
     if(now-r.nextTick>240)r.nextTick=now
     if(Math.floor(last/2)===Math.floor(m.n/2)&&m.winner==null)continue
     let pack=JSON.stringify(snapshot(m,r.events));r.events=[]
     for(let p of r.players)if(p.ws&&(m.winner!=null||p.ws.bufferedAmount<180000))text(p.ws,pack)
     if(m.winner!=null){r.phase='end';lobby(r)}
   }
 },8)
 const stop=()=>{clearInterval(ticker);clearInterval(health);for(let ws of wss.clients)ws.terminate();wss.close();server.closeAllConnections();server.close()}
 try{await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,resolve)})}
 catch(e){stop();throw e}
 return {url:'http://'+host+':'+server.address().port+'/',stop,rooms,server}
}
