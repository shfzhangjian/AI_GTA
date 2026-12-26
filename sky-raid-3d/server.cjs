// Local-only room directory, WebRTC negotiation and fallback transport.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {WebSocketServer}=require('ws')
const {randomInt}=require('node:crypto')
const root=path.join(__dirname,'game')
const files=new Map()
function index(dir){
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const full=path.join(dir,e.name)
  if(e.isDirectory())index(full)
  else if(e.isFile())files.set('/'+path.relative(root,full).split(path.sep).join('/'),full)
 }
}
index(root)
function ips(){
 const usable=Object.entries(os.networkInterfaces()).flatMap(([name,items])=>items
  .filter(n=>n.family==='IPv4'&&!n.internal&&!n.address.startsWith('169.254.'))
  .map(n=>({ip:n.address,virtual:/vethernet|virtual|vmware|wsl|tailscale|docker|hyper-v|vbox/i.test(name)})))
 const real=usable.filter(n=>!n.virtual)
 return (real.length?real:usable).map(n=>n.ip)
}
const types={'.js':'text/javascript; charset=utf-8','.css':'text/css','.html':'text/html; charset=utf-8','.woff2':'font/woff2','.png':'image/png','.wav':'audio/wav'}
function create(){
 const server=http.createServer((req,res)=>{
  const url=req.url.split('?')[0],file=files.get(url==='/'?'/index.html':url)
  res.setHeader('Cache-Control','no-cache')
  if(url==='/lan'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({ips:ips(),port:server.address().port}))}
  if(!file){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',types[path.extname(file)]||'text/plain')
  fs.createReadStream(file).pipe(res)
 })
 const wss=new WebSocketServer({server,path:'/room',maxPayload:200000,verifyClient:({origin,req})=>!origin||origin==='http://'+req.headers.host})
 const rooms=new Map()
 let next=1
 const send=(ws,obj)=>{if(ws.readyState===1&&ws.bufferedAmount<500000)ws.send(JSON.stringify(obj))}
 function status(r){
  let people=r.people.map(({id,slot,name,ship})=>({id,slot,name,ship}))
  for(let ws of r.people)send(ws,{type:'room',me:ws.id,code:r.code,owner:r.owner,map:r.map,people,running:r.running,round:r.round})
 }
 function leave(ws){
  const r=ws.room
  if(!r)return
  ws.room=null
  if(ws.id===r.owner){
   rooms.delete(r.code)
   for(const p of r.people)if(p!==ws){p.room=null;send(p,{type:'closed'})}
  }else{r.people=r.people.filter(p=>p!==ws);status(r)}
 }
 wss.on('connection',ws=>{
  ws.id=next++;ws.alive=true
  ws.on('error',()=>ws.terminate())
  ws.on('pong',()=>ws.alive=true)
  ws.on('close',()=>leave(ws))
  ws.on('message',data=>{
   let msg
   try{msg=JSON.parse(data)}catch{return}
   if(!msg||typeof msg!=='object')return
   const {type,code,name,ship,map,to}=msg
   const valid=i=>Number.isInteger(i)&&i>=0&&i<3
   const validMap=i=>Number.isInteger(i)&&i>=0&&i<9
   if(type==='list'){
    return send(ws,{type,rooms:[...rooms.values()].filter(r=>!r.running).map(r=>({code:r.code,name:r.people[0].name,n:r.people.length,map:r.map}))})
   }
   if(type==='leave')return leave(ws)
   if((type==='create'||type==='join')&&!ws.room){
    let r=rooms.get(code)
    if(type==='create'){
     if(rooms.size>=100)return send(ws,{type:'error',msg:'房间数量已达上限'})
     let id
     do{id=String(randomInt(1000,10000))}while(rooms.has(id))
     r={map:validMap(map)?map:0,code:id,owner:ws.id,people:[],running:false,round:0};rooms.set(id,r)
    }
    if(!r||r.running||r.people.length>=4)return send(ws,{type:'error',msg:!r?'未找到房间':r.running?'该小队已出击':'房间已满'})
    ws.room=r;ws.ship=valid(ship)?ship:0;ws.slot=[0,1,2,3].find(i=>r.people.every(p=>p.slot!==i))
    ws.name=String(name||'').replace(/[^\p{L}\p{N}_-]/gu,'').slice(0,8)||'飞行员'+(ws.slot+1)
    r.people.push(ws);status(r);return
   }
   const r=ws.room
   if(!r)return
   const host=ws.id===r.owner
   if(type==='pick'&&!r.running){
    if(valid(ship))ws.ship=ship
    if(host&&validMap(map))r.map=map
    status(r)
   }
   if(host&&(type==='start'||type==='lobby')){if(type==='start'&&!r.running)r.round++;r.running=type==='start';status(r)}
   if(['signal','relay'].includes(type)){
    const peer=r.people.find(p=>p.id===to)
    if(peer&&peer!==ws&&(host||peer.id===r.owner))send(peer,{type,from:ws.id,body:msg.body})
   }
  })
 })
 const heart=setInterval(()=>{for(let ws of wss.clients){if(!ws.alive)ws.terminate();else{ws.alive=false;ws.ping()}}},10000)
 heart.unref();server.on('close',()=>clearInterval(heart))
 return server
}
if(require.main===module){
 const server=create(),port=Number(process.env.PORT)||8766
 server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'端口已占用，请检查游戏是否已启动，或用 PORT 指定其他端口。':e.message);process.exitCode=1})
 server.listen(port,'0.0.0.0',()=>{
  console.log('空袭先锋 3D  SKY RAID 3D   |   Ctrl+C 关闭房间服务\n主机 http://localhost:'+port)
  for(const ip of ips())console.log('局域网 http://'+ip+':'+port)
  if(process.argv.includes('--open')&&process.platform==='win32')require('child_process').spawn('explorer.exe',['http://localhost:'+port],{windowsHide:true,stdio:'ignore'}).unref()
 })
}
module.exports=create
