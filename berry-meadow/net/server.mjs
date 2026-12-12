import {createServer} from 'node:http'
import {readFileSync,mkdirSync,existsSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {networkInterfaces} from 'node:os'
import {randomBytes,randomInt,createHash} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import {WebSocketServer} from 'ws'
import {createMatch} from '../src/party-engine.mjs'
import {check,landscape,goods,adjust,available,offer,text} from './checks.mjs'

const base=fileURLToPath(new URL('../',import.meta.url))
const dir=process.env.ISLAND_DATA||join(base,'.island-data')
mkdirSync(dir,{recursive:true,mode:0o700})
const db=new DatabaseSync(join(dir,'islands.db'))
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, keyhash TEXT UNIQUE, wallet TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS parcels (owner TEXT, nonce TEXT, kind TEXT, delta INTEGER, PRIMARY KEY(owner,nonce));
CREATE TABLE IF NOT EXISTS groups (code TEXT PRIMARY KEY, owner TEXT, touched INTEGER);
CREATE TABLE IF NOT EXISTS ban (code TEXT, id TEXT, PRIMARY KEY(code,id));`)
const get=(sql,...args)=>db.prepare(sql).get(...args)
const run=(sql,...args)=>db.prepare(sql).run(...args)
const id=()=>randomBytes(10).toString('hex')
const hash=s=>createHash('sha256').update(s).digest('hex')
function commit(f){
 db.exec('BEGIN IMMEDIATE')
 try{f();db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
}
function wallet(p){return JSON.parse(get('SELECT wallet FROM players WHERE id=?',p.id).wallet)}
function store(p,w){run('UPDATE players SET wallet=? WHERE id=?',JSON.stringify(w),p.id)}
const rooms=new Map(),active=new Map()
const colors=['#ef6994','#49bba2','#9783e5','#ed9851','#4c9cde','#db79c9']
const info=p=>({id:p.id,name:p.name,color:p.color})
const send=(p,type,data={})=>{if(p.ws.readyState===1)p.ws.send(JSON.stringify({type,...data}))}
const all=(r,type,data)=>r.people.forEach(p=>send(p,type,data))
const peers=(r)=>[...r.people.values()]
function lobby(r){
 const players=peers(r).map(p=>({...info(p),at:p.at,island:p.home.name,map:p.home.current,busy:!!p.trade||!!p.playing}))
 all(r,'lobby',{players,host:r.host,queue:r.queue,match:r.game?.kind||null})
}
function people(r){
 const list=peers(r)
 for(const p of list){
  if(p.ws.bufferedAmount>100000)continue
  const visitors=list.filter(v=>v!==p&&v.at===p.at&&v.pos).map(v=>({...info(v),...v.pos}))
  send(p,'people',{visitors})
 }
 r.dirty=false
}
function visit(p,a){
 p.at=a.id;p.pos=null;p.room.dirty=true
 const here=peers(p.room).filter(q=>q!==p&&q.at===a.id)
 const anchor=a.at===a.id?a.pos:here[0]?.pos
 const offset=[[-1.25,1.13],[1.32,1.1],[-1.63,-.63],[1.67,-.49],[.21,2.07]][Math.max(0,here.length-1)]
 const landing=anchor?[Math.min(11,Math.max(-11,anchor.x+offset[0])),Math.max(-8,Math.min(9,anchor.z+offset[1])),.16]:null
 send(p,'island',{owner:a.id,scene:a===p?null:a.home,landing:a===p?undefined:landing})
}
const quiet=p=>!p.trade&&!p.playing&&!p.room.queue?.ids.includes(p.id)
const blank=()=>({coins:0,bag:{}})
function notifyTrade(t){
 const {id,pair,ready,offers,revision}=t
 for(const p of pair)send(p,'trade',{trade:{id,players:pair.map(info),offers,ready,revision,inventory:wallet(p)}})
}
function finishTrade(t,success,msg){
 for(const p of t.pair){
  p.trade=null
  send(p,'tradeEnd',{success,msg,inventory:wallet(p)})
 }
 lobby(t.pair[0].room)
}
function confirm(p,t,m){
 check(t.revision===m.revision,'对方更新了物品，请重新确认')
 check(t.pair.some(v=>goods.some(k=>available(t.offers[v.id],k)>0)),'先放入物品或金币')
 t.ready[p.id]=true
 if(!t.pair.every(v=>t.ready[v.id]))return notifyTrade(t)
 const [a,b]=t.pair
 commit(()=>{
  const wa=wallet(a),wb=wallet(b),oa=offer(wa,t.offers[a.id]),ob=offer(wb,t.offers[b.id])
  for(const k of goods){
   const n=available(oa,k)-available(ob,k)
   adjust(wa,k,-n);adjust(wb,k,n)
  }
  store(a,wa);store(b,wb)
 })
 finishTrade(t,true,'交换完成，物品已收到联机背包')
}
function stopPlay(p){
 const r=p.room
 if(r.queue){
  r.queue.ids=r.queue.ids.filter(i=>i!==p.id)
  if(!r.queue.ids.length)r.queue=null
 }
 if(!p.playing)return
 const g=r.game
 g.ids=g.ids.filter(i=>i!==p.id);g.engine.remove(p.id)
 p.playing=false;send(p,'roundEnd',{msg:'已退出本场游戏'})
 if(g.ids.length<2){
  for(const i of g.ids){
   const other=r.people.get(i);other.playing=false
   send(other,'roundEnd',{msg:'人数不足，本场已结束'})
  }
  r.game=null
 }
}
function leave(p){
 if(!p.room)return
 const r=p.room
 if(p.trade)finishTrade(p.trade,false,'好友离线，交换已取消')
 stopPlay(p)
 r.people.delete(p.id);active.delete(p.id);p.room=null
 if(!r.people.size){rooms.delete(r.code);return}
 for(const q of r.people.values())if(q.at===p.id){visit(q,q);send(q,'note',{msg:'岛主离开了，已返回自己的岛'})}
 if(p.id===r.host)r.host=peers(r)[0].id
 r.dirty=true;lobby(r)
}
function enter(p,m){
 check(!p.room&&typeof m.token==='string'&&/^[0-9a-f]{64}$/.test(m.token),'身份信息不完整')
 const name=text(m.name,8),keyhash=hash(m.token)
 const account=get('SELECT id FROM players WHERE keyhash=?',keyhash)
 const uid=account?.id||id()
 check(!active.has(uid),'这个身份已在另一页联机，请先在那里离开房间')
 const home=landscape(m.home)
 let code=m.code,group
 if(code){
  check(typeof code==='string'&&/^[A-Z2-9]{8}$/.test(code),'请输入 8 位房间码')
  group=get('SELECT owner FROM groups WHERE code=?',code)
  check(group&&!get('SELECT 1 FROM ban WHERE code=? AND id=?',code,uid),'房间不存在或暂时无法加入')
 }else{
  const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  do{code=Array.from({length:8},()=>chars[randomInt(chars.length)]).join('')}while(get('SELECT 1 FROM groups WHERE code=?',code))
  run('INSERT INTO groups VALUES(?,?,?)',code,uid,Date.now())
 }
 const r=rooms.get(code)||{code,people:new Map(),host:uid,game:null,queue:null,dirty:true}
 check(r.people.size<6,'房间已经有 6 位小伙伴啦')
 check(!peers(r).some(v=>v.name===name),'昵称已被使用，换一个吧')
 if(!account)run('INSERT INTO players VALUES(?,?,?)',uid,keyhash,JSON.stringify({coins:60,bag:{strawberry:3,carrot:3,pumpkin:1}}))
 const color=colors.find(c=>!peers(r).some(v=>v.color===c))
 Object.assign(p,{room:r,id:uid,name,home,at:uid,color,invites:new Map(),pos:null})
 if(group?.owner===uid)r.host=uid
 rooms.set(code,r);r.people.set(uid,p);active.set(uid,p)
 run('UPDATE groups SET touched=? WHERE code=?',Date.now(),code)
 send(p,'welcome',{id:uid,code,inventory:wallet(p),url:p.url})
 lobby(r);r.dirty=true
}
function message(p,m){
 check(m&&typeof m.type==='string')
 if(!p.room)return enter(p,m.type==='join'?m:{})
 const r=p.room,other=r.people.get(m.to)
 if(m.type==='move'){
  const {x,z,a}=m
  if([x,z,a].every(Number.isFinite)&&Math.abs(x)<=12&&Math.abs(z)<=10){
   p.pos={x,z,a:a%(Math.PI*2)};r.dirty=true
  }
  return
 }
 if(m.type==='scene'){
  check(p.at===p.id)
  const scene=landscape(m.home),renamed=scene.name!==p.home.name||scene.current!==p.home.current
  p.home=scene;r.dirty=true
  for(const q of r.people.values())if(q!==p&&q.at===p.id)send(q,'island',{owner:p.id,scene})
  if(renamed)lobby(r)
  return
 }
 if(m.type==='visit'){
  check(other&&quiet(p),'请先完成交换或退出游戏')
  visit(p,other);lobby(r);return
 }
 if(m.type==='chat'){
  check(Date.now()-(p.chatAt||0)>650,'说慢一点吧')
  const value=text(m.text);p.chatAt=Date.now()
  all(r,'chat',{from:p.id,name:p.name,text:value});return
 }
 if(m.type==='kick'){
  check(p.id===r.host&&other&&other!==p)
  run('INSERT OR IGNORE INTO ban VALUES(?,?)',r.code,other.id)
  send(other,'removed',{msg:'已离开这个房间'});leave(other);other.ws.close(1000);return
 }
 if(m.type==='parcel'){
  const {nonce,kind,delta}=m
  check(quiet(p)&&typeof nonce==='string'&&/^[a-f0-9]{32}$/.test(nonce)&&goods.includes(kind)&&Number.isInteger(delta)&&Math.abs(delta)<=9999&&delta!==0)
  const w=wallet(p)
  const prev=get('SELECT kind,delta FROM parcels WHERE owner=? AND nonce=?',p.id,nonce)
  if(prev)check(prev.delta===delta&&prev.kind===kind)
  else commit(()=>{
   adjust(w,kind,delta);store(p,w);run('INSERT INTO parcels VALUES(?,?,?,?)',p.id,nonce,kind,delta)
  })
  send(p,'posted',{nonce,inventory:w});return
 }
 if(m.type==='invite'){
  check(other&&other!==p&&quiet(p)&&quiet(other),'小伙伴正在忙')
  check(!p.invited||Date.now()-p.invited>3500,'请稍等再邀请')
  p.invited=Date.now();other.invites.set(p.id,p.invited)
  send(other,'invited',{from:p.id,name:p.name});send(p,'note',{msg:'已经发出交换邀请'});return
 }
 if(m.type==='answer'){
  check(other&&Date.now()-(p.invites.get(other.id)||0)<30000,'邀请已过期')
  p.invites.delete(other.id)
  if(!m.accept)return send(other,'note',{msg:'小伙伴这次没空交换'})
  check(quiet(p)&&quiet(other),'小伙伴正在忙')
  const t={id:id(),pair:[other,p],offers:{[other.id]:blank(),[p.id]:blank()},ready:{},revision:0,last:Date.now()}
  p.trade=other.trade=t;notifyTrade(t);lobby(r);return
 }
 if(['offer','confirm','cancelTrade'].includes(m.type)){
  const t=p.trade
  check(t&&t.id===m.id,'本次交换已结束')
  t.last=Date.now()
  if(m.type==='cancelTrade')return finishTrade(t,false,'交换已取消，物品未变动')
  if(m.type==='confirm')return confirm(p,t,m)
  t.offers[p.id]=offer(wallet(p),m.offer);t.ready={};t.revision++;notifyTrade(t);return
 }
 if(m.type==='queue'){
  check(!r.game&&quiet(p)&&['fruit','pairs'].includes(m.kind),'请先结束正在进行的活动')
  if(!r.queue)r.queue={kind:m.kind,ids:[]}
  check(r.queue.kind===m.kind,'已有其他游戏在组队')
  r.queue.ids.push(p.id);lobby(r);return
 }
 if(m.type==='start'){
  const q=r.queue
  check(q&&q.ids[0]===p.id&&q.ids.length>1,'请等小伙伴加入')
  const players=q.ids.map(i=>info(r.people.get(i)))
  r.game={...q,engine:createMatch(q.kind,q.ids,Date.now()),players};r.queue=null
  for(const uid of q.ids){
   const v=r.people.get(uid);v.playing=true
   send(v,'round',{players,state:r.game.engine.snapshot()})
  }
  lobby(r);return
 }
 if(m.type==='input'){if(p.playing)r.game.engine.input(p.id,m.data,Date.now());return}
 if(m.type==='leaveGame'){stopPlay(p);lobby(r);return}
}
setInterval(()=>{
 for(const r of rooms.values()){
  if(r.dirty)people(r)
  const g=r.game
  if(!g)continue
  g.engine.tick(Date.now())
  if(!g.engine.done){
   const state=g.engine.snapshot()
   for(const i of g.ids)send(r.people.get(i),'frame',{state})
  }else{
   const results=g.players.filter(v=>g.ids.includes(v.id)).map(v=>({...v,score:g.engine.scores[v.id]})).sort((a,b)=>b.score-a.score)
   commit(()=>{
    for(const u of results){
     const p=r.people.get(u.id),w=wallet(p)
     u.prize=u.score>0?(u.score===results[0].score?30:18):0
     u.prize=Math.min(u.prize,1e9-w.coins);adjust(w,'coins',u.prize);store(p,w)
    }
   })
   for(const i of g.ids){
    const p=r.people.get(i);p.playing=false;send(p,'roundEnd',{results,inventory:wallet(p)})
   }
   r.game=null;lobby(r)
  }
 }
},75).unref()

const html=readFileSync(join(base,'release','莓莓小农场.html'))
const port=Number(process.env.PORT||8787)
const address=Object.values(networkInterfaces()).flat().find(v=>v.family==='IPv4'&&!v.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(v.address))?.address
const lan='http://'+(address||'127.0.0.1')+':'+port
// A short-lived tunnel is only started by the separate, explicit internet launcher.
function invitationOrigin(){
 try{
  const f=join(dir,'invite.json')
  if(!existsSync(f))return lan
  const v=JSON.parse(readFileSync(f,'utf8'))
  if(!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(v.url)||Date.now()-v.at>15000)return lan
  return v.url
 }catch{return lan}
}
let shareOrigin=invitationOrigin()
setInterval(()=>{
 const target=invitationOrigin()
 if(target!==shareOrigin){
  shareOrigin=target
  for(const p of active.values())if(p.local){p.url=target;send(p,'address',{url:target})}
 }
},2500).unref()
const server=createServer((req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Frame-Options','DENY')
 if(req.method==='GET'&&req.url==='/ready'){res.setHeader('Content-Type','text/plain');return res.end('berry-islands-v1')}
 if(req.method!=='GET'||req.url.split('?')[0]!=='/'){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)
})
const wss=new WebSocketServer({noServer:true,maxPayload:256*1024,perMessageDeflate:false})
server.on('upgrade',(req,socket,head)=>{
 const origin=req.headers.origin,host=req.headers.host
 if(req.url!=='/islands'||wss.clients.size>=128||!host||!(origin==='null'||origin==='https://'+host||origin==='http://'+host))return socket.destroy()
 wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req))
})
const attempts=new Map()
wss.on('connection',(ws,req)=>{
 const local=req.headers.origin==='null'||/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.origin)
 const p={ws,local,alive:true,count:0,since:Date.now(),connected:Date.now(),url:local?shareOrigin:lan}
 ws.on('pong',()=>p.alive=true);ws.on('error',()=>ws.terminate());ws.on('close',()=>leave(p))
 ws.player=p
 ws.on('message',(data,binary)=>{
  let m
  try{
   if(Date.now()-p.since>1000){p.since=Date.now();p.count=0}
   if(binary||++p.count>110)return ws.close(1008)
   m=JSON.parse(data)
   if(!p.room){
    const ip=req.socket.remoteAddress
    const limit=attempts.get(ip)||{start:Date.now(),n:0}
    if(Date.now()-limit.start>60000){limit.n=0;limit.start=Date.now()}
    attempts.set(ip,limit);check(++limit.n<65,'加入太频繁，请稍后再试')
   }
   message(p,m)
  }catch(e){
   const msg=/^[\u4e00-\u9fff]/.test(e.message)?e.message:'操作没有完成，请重试'
   send(p,'error',{msg,action:m?.type,nonce:m?.nonce})
   if(p.trade)notifyTrade(p.trade)
   if(!p.room)ws.close(1008)
  }
 })
})
setInterval(()=>{
 for(const ws of wss.clients){
  const p=ws.player
  if(!p.alive||(!p.room&&Date.now()-p.connected>15000))ws.terminate()
  else{p.alive=false;ws.ping()}
  if(p.trade&&Date.now()-p.trade.last>120000)finishTrade(p.trade,false,'交换超时，物品未变动')
 }
 for(const [k,v] of attempts)if(Date.now()-v.start>120000)attempts.delete(k)
},12000).unref()
server.listen(port,process.env.HOST||'0.0.0.0',()=>{
 console.log('莓莓群岛已启动',lan,'本机 http://127.0.0.1:'+port)
 const stopFile=join(dir,'stop')
 rmSync(stopFile,{force:true})
 let idleAt=Date.now()
 // Shutdown is a local file operation only. There is no remote admin endpoint.
 setInterval(()=>{
  if(active.size)idleAt=Date.now()
  if(!existsSync(stopFile)&&!(process.env.ISLAND_IDLE_MS&&Date.now()-idleAt>Number(process.env.ISLAND_IDLE_MS)))return
  rmSync(stopFile,{force:true});db.close();process.exit(0)
 },1200).unref()
})
